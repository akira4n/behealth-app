import "server-only";
import { io } from "next/cache";
import { and, asc, eq, gte, lt } from "drizzle-orm";
import { requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import {
  dailyActivities,
  dailyAiCoachLogs,
  dailyFuelLogs,
  focusKanbanCards,
  holidayRestDays,
} from "@/lib/db/schema";
import {
  buildInitialCoachSnapshot,
  MAX_DAILY_AI_REFRESHES,
  parseStoredCoachActions,
} from "@/lib/ai/coach";
import {
  buildCalendarDayMetaFromIso,
  getTodayIsoInTimeZone,
  shiftIsoDate,
} from "@/lib/dashboard/date-utils";
import { evaluateStreakAndHolidayQuota } from "@/lib/dashboard/streak-engine";
import type {
  BerandaSnapshot,
  CalendarDayRecord,
  CompletedTaskLog,
  DashboardTask,
  FocusKanbanCard,
  FuelTrackerState,
} from "@/lib/types/dashboard";
import {
  calculateBerandaStats,
  deriveOrbStatuses,
  formatBodyMetric,
  formatSoulReadingMeta,
  FUEL_PRESETS,
} from "@/lib/utils";

type ActivityRow = typeof dailyActivities.$inferSelect;
type FuelRow = typeof dailyFuelLogs.$inferSelect;

function formatActivityMeta(row: ActivityRow): string {
  if (row.category === "digital") {
    const mins = row.durationMinutes ?? 15;
    const durLabel = mins === 60 ? "1 Jam" : `${mins}m`;
    return row.digitalPreset === "eye_detox"
      ? `${durLabel} Detox Layar`
      : `${durLabel} Sesi Fokus`;
  }

  if (row.category === "body") {
    return formatBodyMetric(row.bodyValue ?? 15, row.bodyUnit ?? "menit");
  }

  return formatSoulReadingMeta(row.soulType ?? "buku", row.soulPages ?? 1);
}

function mapActivityRowToTask(row: ActivityRow): DashboardTask {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    meta: formatActivityMeta(row),
    completed: row.completed,
    presetKey: row.digitalPreset ?? undefined,
    bodyMetric:
      row.category === "body"
        ? {
            value: row.bodyValue ?? 15,
            unit: row.bodyUnit ?? "menit",
          }
        : undefined,
    soulReading:
      row.category === "soul"
        ? {
            readingType: row.soulType ?? "buku",
            pages: row.soulPages ?? 1,
          }
        : undefined,
  };
}

function deriveFuelTasks(fuelTracker: FuelTrackerState): DashboardTask[] {
  const result: DashboardTask[] = [];
  const waterPreset = FUEL_PRESETS.find((item) => item.key === "water_2l");
  const mealsPreset = FUEL_PRESETS.find(
    (item) => item.key === "healthy_meals_3x"
  );

  if (waterPreset && fuelTracker.waterGlasses > 0) {
    result.push({
      id: "fuel-water_2l",
      title: waterPreset.title,
      category: "fuel",
      meta: `${fuelTracker.waterGlasses}/8 Gelas`,
      completed: fuelTracker.waterGlasses >= 8,
      presetKey: "water_2l",
    });
  }

  const mealsCount =
    (fuelTracker.mealsDone.pagi ? 1 : 0) +
    (fuelTracker.mealsDone.siang ? 1 : 0) +
    (fuelTracker.mealsDone.malam ? 1 : 0);

  if (mealsPreset && mealsCount > 0) {
    result.push({
      id: "fuel-healthy_meals_3x",
      title: mealsPreset.title,
      category: "fuel",
      meta: `${mealsCount}/3 Kali`,
      completed: mealsCount >= 3,
      presetKey: "healthy_meals_3x",
    });
  }

  return result;
}

function countFuelMeals(row: FuelRow): number {
  return (
    (row.mealPagi ? 1 : 0) + (row.mealSiang ? 1 : 0) + (row.mealMalam ? 1 : 0)
  );
}

function hasAnyCompletedPillarFromSlim(
  activities: readonly { category: "digital" | "body" | "soul"; completed: boolean }[],
  fuelRow:
    | { waterGlasses: number; mealPagi: boolean; mealSiang: boolean; mealMalam: boolean }
    | undefined
): boolean {
  if (fuelRow) {
    const fuelWaterDone = fuelRow.waterGlasses >= 8;
    const fuelMealsDone =
      fuelRow.mealPagi && fuelRow.mealSiang && fuelRow.mealMalam;
    if (fuelWaterDone || fuelMealsDone) return true;
  }

  const hasDigitalDone = activities.some(
    (row) => row.category === "digital" && row.completed
  );
  if (hasDigitalDone) return true;

  const hasSoulDone = activities.some(
    (row) => row.category === "soul" && row.completed
  );
  if (hasSoulDone) return true;

  const bodyRows = activities.filter((row) => row.category === "body");
  if (bodyRows.length > 0 && bodyRows.every((row) => row.completed)) {
    return true;
  }

  return false;
}

export async function getTodayRhythm(): Promise<BerandaSnapshot> {
  const user = await requireUser();
  const db = getDb();
  await io();
  const todayIso = getTodayIsoInTimeZone(user.timezone);
  const cutoff27DaysAgo = shiftIsoDate(todayIso, -27);

  const [
    recentActivityRows,
    olderActivityRows,
    recentFuelRows,
    olderFuelRows,
    restRows,
    kanbanRows,
    aiCoachRows,
  ] = await Promise.all([
    // 1. Detail lengkap hanya untuk 28 hari terakhir (hari ini + 27 hari lalu)
    db
      .select()
      .from(dailyActivities)
      .where(
        and(
          eq(dailyActivities.userId, user.id),
          gte(dailyActivities.logDate, cutoff27DaysAgo)
        )
      )
      .orderBy(asc(dailyActivities.createdAt)),
    // 2. Kolom minimal untuk evaluasi streak tak terbatas (> 27 hari lalu)
    db
      .select({
        logDate: dailyActivities.logDate,
        category: dailyActivities.category,
        completed: dailyActivities.completed,
      })
      .from(dailyActivities)
      .where(
        and(
          eq(dailyActivities.userId, user.id),
          lt(dailyActivities.logDate, cutoff27DaysAgo)
        )
      ),
    db
      .select()
      .from(dailyFuelLogs)
      .where(
        and(
          eq(dailyFuelLogs.userId, user.id),
          gte(dailyFuelLogs.logDate, cutoff27DaysAgo)
        )
      ),
    db
      .select({
        logDate: dailyFuelLogs.logDate,
        waterGlasses: dailyFuelLogs.waterGlasses,
        mealPagi: dailyFuelLogs.mealPagi,
        mealSiang: dailyFuelLogs.mealSiang,
        mealMalam: dailyFuelLogs.mealMalam,
      })
      .from(dailyFuelLogs)
      .where(
        and(
          eq(dailyFuelLogs.userId, user.id),
          lt(dailyFuelLogs.logDate, cutoff27DaysAgo)
        )
      ),
    db
      .select({
        restDate: holidayRestDays.restDate,
        weekStartDate: holidayRestDays.weekStartDate,
      })
      .from(holidayRestDays)
      .where(eq(holidayRestDays.userId, user.id)),
    db
      .select()
      .from(focusKanbanCards)
      .where(eq(focusKanbanCards.userId, user.id))
      .orderBy(asc(focusKanbanCards.position), asc(focusKanbanCards.createdAt)),
    db
      .select()
      .from(dailyAiCoachLogs)
      .where(
        and(
          eq(dailyAiCoachLogs.userId, user.id),
          eq(dailyAiCoachLogs.logDate, todayIso)
        )
      )
      .limit(1)
      .catch(() => []),
  ]);

  const activitiesByDate = new Map<string, ActivityRow[]>();
  for (const row of recentActivityRows) {
    const list = activitiesByDate.get(row.logDate) ?? [];
    list.push(row);
    activitiesByDate.set(row.logDate, list);
  }

  const fuelByDate = new Map<string, FuelRow>();
  for (const row of recentFuelRows) {
    fuelByDate.set(row.logDate, row);
  }

  // Kumpulkan semua tanggal sebelum hari ini yang menuntaskan >= 1 pilar (28 hari + riwayat lama)
  const slimActivitiesByDate = new Map<
    string,
    { category: "digital" | "body" | "soul"; completed: boolean }[]
  >();
  for (const row of recentActivityRows) {
    if (row.logDate >= todayIso) continue;
    const list = slimActivitiesByDate.get(row.logDate) ?? [];
    list.push({ category: row.category, completed: row.completed });
    slimActivitiesByDate.set(row.logDate, list);
  }
  for (const row of olderActivityRows) {
    const list = slimActivitiesByDate.get(row.logDate) ?? [];
    list.push({ category: row.category, completed: row.completed });
    slimActivitiesByDate.set(row.logDate, list);
  }

  const slimFuelByDate = new Map<
    string,
    {
      waterGlasses: number;
      mealPagi: boolean;
      mealSiang: boolean;
      mealMalam: boolean;
    }
  >();
  for (const row of recentFuelRows) {
    if (row.logDate < todayIso) {
      slimFuelByDate.set(row.logDate, row);
    }
  }
  for (const row of olderFuelRows) {
    slimFuelByDate.set(row.logDate, row);
  }

  const candidatePastDates = new Set<string>([
    ...slimActivitiesByDate.keys(),
    ...slimFuelByDate.keys(),
  ]);

  const activePastDates = new Set<string>();
  for (const dateIso of candidatePastDates) {
    if (
      hasAnyCompletedPillarFromSlim(
        slimActivitiesByDate.get(dateIso) ?? [],
        slimFuelByDate.get(dateIso)
      )
    ) {
      activePastDates.add(dateIso);
    }
  }

  const streakEval = evaluateStreakAndHolidayQuota({
    todayIso,
    activeDates: activePastDates,
    existingRestDates: restRows,
  });

  if (streakEval.newRestDaysToPersist.length > 0) {
    await db
      .insert(holidayRestDays)
      .values(
        streakEval.newRestDaysToPersist.map((item) => ({
          userId: user.id,
          restDate: item.restDate,
          weekStartDate: item.weekStartDate,
        }))
      )
      .onConflictDoNothing();
  }

  // Susun state hari ini
  const todayFuelRow = fuelByDate.get(todayIso);
  const fuelTracker: FuelTrackerState = todayFuelRow
    ? {
        waterGlasses: todayFuelRow.waterGlasses,
        mealsDone: {
          pagi: todayFuelRow.mealPagi,
          siang: todayFuelRow.mealSiang,
          malam: todayFuelRow.mealMalam,
        },
      }
    : {
        waterGlasses: 0,
        mealsDone: {
          pagi: false,
          siang: false,
          malam: false,
        },
      };

  const todayActivityTasks = (activitiesByDate.get(todayIso) ?? []).map(
    mapActivityRowToTask
  );
  const todayTasks: DashboardTask[] = [
    ...deriveFuelTasks(fuelTracker),
    ...todayActivityTasks,
  ];

  // Susun 27 hari riwayat sebelum hari ini
  const history27Days: CalendarDayRecord[] = [];
  for (let daysAgo = 27; daysAgo >= 1; daysAgo--) {
    const dateIso = shiftIsoDate(todayIso, -daysAgo);
    const meta = buildCalendarDayMetaFromIso(dateIso, todayIso);
    const completedTasks: CompletedTaskLog[] = [];

    const dayFuel = fuelByDate.get(dateIso);
    if (dayFuel) {
      if (dayFuel.waterGlasses >= 8) {
        completedTasks.push({
          id: `fuel-water-${dateIso}`,
          title: "Minum Air ±2 Liter / Hari",
          category: "fuel",
          meta: `${dayFuel.waterGlasses} gelas`,
        });
      }
      const mealsCount = countFuelMeals(dayFuel);
      if (mealsCount >= 3) {
        completedTasks.push({
          id: `fuel-meals-${dateIso}`,
          title: "Makan Bergizi ±3x / Hari",
          category: "fuel",
          meta: `${mealsCount} kali`,
        });
      }
    }

    const dayActivities = activitiesByDate.get(dateIso) ?? [];
    for (const row of dayActivities) {
      if (!row.completed) continue;
      completedTasks.push({
        id: row.id,
        title: row.title,
        category: row.category,
        meta: formatActivityMeta(row),
      });
    }

    history27Days.push({
      ...meta,
      completedTasks,
    });
  }

  const kanbanCards: FocusKanbanCard[] = kanbanRows.map((row) => ({
    id: row.id,
    title: row.title,
    status: row.status,
  }));

  const storedCoach = aiCoachRows[0];
  const todayStats = calculateBerandaStats(todayTasks);
  const todayStreakDays =
    streakEval.baseStreakDays + (todayStats.isStreakSafe ? 1 : 0);

  const aiCoach = storedCoach
    ? {
        logDate: storedCoach.logDate,
        refreshCount: storedCoach.refreshCount,
        maxRefreshes: MAX_DAILY_AI_REFRESHES,
        speech: storedCoach.speech,
        burnoutSummary: storedCoach.burnoutSummary,
        actions: parseStoredCoachActions(storedCoach.actionsJson),
        source: storedCoach.source,
        updatedAtIso: storedCoach.updatedAt.toISOString(),
      }
    : buildInitialCoachSnapshot(
        todayIso,
        user.name,
        user.gender,
        todayStreakDays,
        streakEval.holidayQuotaLeft,
        streakEval.holidayQuotaMax,
        fuelTracker,
        deriveOrbStatuses(todayTasks),
        todayTasks,
        history27Days
      );

  return {
    user: {
      name: user.name,
      email: user.email,
      initial: user.name.trim().charAt(0).toUpperCase() || "B",
      motto: user.motto,
      gender: user.gender,
    },
    baseStreakDays: streakEval.baseStreakDays,
    holidayQuotaLeft: streakEval.holidayQuotaLeft,
    holidayQuotaMax: streakEval.holidayQuotaMax,
    tasks: todayTasks,
    fuelTracker,
    kanbanCards,
    history27Days,
    todayMeta: buildCalendarDayMetaFromIso(todayIso, todayIso),
    aiCoach,
  };
}
