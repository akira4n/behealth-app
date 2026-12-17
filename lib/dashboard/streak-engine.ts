import {
  getWeekStartSundayIso,
  shiftIsoDate,
} from "@/lib/dashboard/date-utils";

export const DEFAULT_WEEKLY_HOLIDAY_QUOTA = 2;

export interface HolidayRestRecord {
  restDate: string;
  weekStartDate: string;
}

export interface StreakEvaluationInput {
  todayIso: string;
  /** Tanggal sebelum todayIso yang memiliki minimal 1 pilar tuntas */
  activeDates: ReadonlySet<string>;
  existingRestDates: readonly HolidayRestRecord[];
  maxWeeklyQuota?: number;
}

export interface StreakEvaluationResult {
  baseStreakDays: number;
  newRestDaysToPersist: HolidayRestRecord[];
  holidayQuotaLeft: number;
  holidayQuotaMax: number;
}

/**
 * Evaluasi streak & kuota libur secara lazy hingga kemarin (todayIso - 1).
 * - Hari aktif (+1 streak).
 * - Hari kosong saat streak > 0: pakai 1 tiket kuota mingguan (reset tiap Minggu).
 *   Streak bertahan tanpa +1; jika kuota minggu tersebut habis, streak putus ke 0.
 * - Saat streak sudah 0, hari kosong TIDAK memotong kuota libur.
 */
export function evaluateStreakAndHolidayQuota(
  input: StreakEvaluationInput
): StreakEvaluationResult {
  const holidayQuotaMax = input.maxWeeklyQuota ?? DEFAULT_WEEKLY_HOLIDAY_QUOTA;
  const currentWeekStart = getWeekStartSundayIso(input.todayIso);

  const existingRestSet = new Set<string>();
  const usedByWeek = new Map<string, number>();

  for (const record of input.existingRestDates) {
    if (record.restDate >= input.todayIso) continue;
    if (!existingRestSet.has(record.restDate)) {
      existingRestSet.add(record.restDate);
      usedByWeek.set(
        record.weekStartDate,
        (usedByWeek.get(record.weekStartDate) ?? 0) + 1
      );
    }
  }

  const pastActiveDates = Array.from(input.activeDates)
    .filter((d) => d < input.todayIso)
    .sort();

  if (pastActiveDates.length === 0) {
    const usedThisWeek = usedByWeek.get(currentWeekStart) ?? 0;
    return {
      baseStreakDays: 0,
      newRestDaysToPersist: [],
      holidayQuotaLeft: Math.max(0, holidayQuotaMax - usedThisWeek),
      holidayQuotaMax,
    };
  }

  const earliestActiveIso = pastActiveDates[0];
  const yesterdayIso = shiftIsoDate(input.todayIso, -1);

  let streak = 0;
  const newRestDaysToPersist: HolidayRestRecord[] = [];
  let cursor = earliestActiveIso;

  while (cursor <= yesterdayIso) {
    if (input.activeDates.has(cursor)) {
      streak += 1;
    } else if (existingRestSet.has(cursor)) {
      // Sudah dilindungi tiket libur yang tersimpan sebelumnya; streak bertahan (+0)
    } else if (streak > 0) {
      const weekStart = getWeekStartSundayIso(cursor);
      const used = usedByWeek.get(weekStart) ?? 0;
      if (used < holidayQuotaMax) {
        usedByWeek.set(weekStart, used + 1);
        newRestDaysToPersist.push({
          restDate: cursor,
          weekStartDate: weekStart,
        });
      } else {
        streak = 0;
      }
    }

    cursor = shiftIsoDate(cursor, 1);
  }

  const usedThisWeek = usedByWeek.get(currentWeekStart) ?? 0;

  return {
    baseStreakDays: streak,
    newRestDaysToPersist,
    holidayQuotaLeft: Math.max(0, holidayQuotaMax - usedThisWeek),
    holidayQuotaMax,
  };
}
