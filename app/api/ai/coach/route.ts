import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth/session";
import { getTodayIsoInTimeZone } from "@/lib/dashboard/date-utils";
import { getDb } from "@/lib/db";
import { dailyAiCoachLogs } from "@/lib/db/schema";
import {
  computePillar7dCounts,
  generateAiCoachAdvice,
  MAX_DAILY_AI_REFRESHES,
  parseStoredCoachActions,
} from "@/lib/ai/coach";
import { getTodayRhythm } from "@/lib/queries/dashboard";
import type { AiCoachSnapshot } from "@/lib/types/dashboard";
import { calculateBerandaStats, deriveOrbStatuses } from "@/lib/utils";
import { aiCoachRequestSchema } from "@/lib/validators/dashboard";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sesi login berakhir, silakan masuk kembali." },
      { status: 401 }
    );
  }

  let rawBody: unknown = {};
  try {
    rawBody = await request.json();
  } catch {
    rawBody = {};
  }

  const parsed = aiCoachRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Permintaan saran tidak valid." },
      { status: 400 }
    );
  }

  const db = getDb();
  const todayIso = getTodayIsoInTimeZone(user.timezone);

  let existing: typeof dailyAiCoachLogs.$inferSelect | undefined;
  try {
    const existingRows = await db
      .select()
      .from(dailyAiCoachLogs)
      .where(
        and(
          eq(dailyAiCoachLogs.userId, user.id),
          eq(dailyAiCoachLogs.logDate, todayIso)
        )
      )
      .limit(1);
    existing = existingRows[0];
  } catch {
    existing = undefined;
  }

  if (existing && existing.refreshCount >= MAX_DAILY_AI_REFRESHES) {
    const lockedSnapshot: AiCoachSnapshot = {
      logDate: existing.logDate,
      refreshCount: existing.refreshCount,
      maxRefreshes: MAX_DAILY_AI_REFRESHES,
      speech: existing.speech,
      burnoutSummary: existing.burnoutSummary,
      actions: parseStoredCoachActions(existing.actionsJson),
      source: existing.source,
      updatedAtIso: existing.updatedAt.toISOString(),
    };

    return NextResponse.json(
      {
        error:
          "Kuota saran AI hari ini sudah habis (2/2). Reset otomatis besok ya!",
        aiCoach: lockedSnapshot,
      },
      { status: 429 }
    );
  }

  const rhythm = await getTodayRhythm();
  const stats = calculateBerandaStats(rhythm.tasks);
  const orbStatuses = deriveOrbStatuses(rhythm.tasks);
  const streakDays = rhythm.baseStreakDays + (stats.isStreakSafe ? 1 : 0);
  const mealsDoneCount =
    (rhythm.fuelTracker.mealsDone.pagi ? 1 : 0) +
    (rhythm.fuelTracker.mealsDone.siang ? 1 : 0) +
    (rhythm.fuelTracker.mealsDone.malam ? 1 : 0);

  const advice = await generateAiCoachAdvice({
    userName: rhythm.user.name,
    gender: rhythm.user.gender,
    todayIso,
    mood: parsed.data.mood,
    streakDays,
    holidayQuotaLeft: rhythm.holidayQuotaLeft,
    holidayQuotaMax: rhythm.holidayQuotaMax,
    waterGlasses: rhythm.fuelTracker.waterGlasses,
    mealsDoneCount,
    orbStatuses,
    todayTasks: rhythm.tasks.map((t) => ({
      title: t.title,
      category: t.category,
      meta: t.meta,
      completed: t.completed,
    })),
    pillar7dCounts: computePillar7dCounts(rhythm.history27Days, rhythm.tasks),
  });

  // Hanya kurangi kuota harian 2/2 jika benar-benar memanggil Gemini AI
  const currentCount = existing?.refreshCount ?? 0;
  const nextRefreshCount =
    advice.source === "gemini"
      ? Math.min(MAX_DAILY_AI_REFRESHES, currentCount + 1)
      : currentCount;

  const actionsJson = JSON.stringify(advice.actions);

  try {
    const [saved] = await db
      .insert(dailyAiCoachLogs)
      .values({
        userId: user.id,
        logDate: todayIso,
        refreshCount: nextRefreshCount,
        speech: advice.speech,
        burnoutSummary: advice.burnoutSummary,
        actionsJson,
        source: advice.source,
      })
      .onConflictDoUpdate({
        target: [dailyAiCoachLogs.userId, dailyAiCoachLogs.logDate],
        set: {
          refreshCount: nextRefreshCount,
          speech: advice.speech,
          burnoutSummary: advice.burnoutSummary,
          actionsJson,
          source: advice.source,
          updatedAt: sql`now()`,
        },
      })
      .returning();

    const snapshot: AiCoachSnapshot = {
      logDate: saved.logDate,
      refreshCount: saved.refreshCount,
      maxRefreshes: MAX_DAILY_AI_REFRESHES,
      speech: saved.speech,
      burnoutSummary: saved.burnoutSummary,
      actions: parseStoredCoachActions(saved.actionsJson),
      source: saved.source,
      updatedAtIso: saved.updatedAt.toISOString(),
    };

    return NextResponse.json({ aiCoach: snapshot });
  } catch {
    const fallbackSnapshot: AiCoachSnapshot = {
      logDate: todayIso,
      refreshCount: nextRefreshCount,
      maxRefreshes: MAX_DAILY_AI_REFRESHES,
      speech: advice.speech,
      burnoutSummary: advice.burnoutSummary,
      actions: advice.actions,
      source: advice.source,
      updatedAtIso: new Date().toISOString(),
    };

    return NextResponse.json({ aiCoach: fallbackSnapshot });
  }
}
