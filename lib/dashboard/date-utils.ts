import type { CalendarDayMeta } from "@/lib/types/dashboard";

const WEEKDAY_SHORT_ID = [
  "Min",
  "Sen",
  "Sel",
  "Rab",
  "Kam",
  "Jum",
  "Sab",
] as const;

const WEEKDAY_FULL_ID = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
] as const;

const MONTH_SHORT_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
] as const;

export function parseIsoDateUtc(dateIso: string): Date {
  const [y, m, d] = dateIso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function formatUtcDateIso(utcDate: Date): string {
  const year = utcDate.getUTCFullYear();
  const month = String(utcDate.getUTCMonth() + 1).padStart(2, "0");
  const day = String(utcDate.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayIsoInTimeZone(
  timeZone = "Asia/Jakarta",
  now: Date = new Date()
): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);
  } catch {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);
  }
}

export function shiftIsoDate(dateIso: string, deltaDays: number): string {
  const utc = parseIsoDateUtc(dateIso);
  utc.setUTCDate(utc.getUTCDate() + deltaDays);
  return formatUtcDateIso(utc);
}

/**
 * Mengembalikan tanggal hari Minggu (awal minggu) untuk minggu yang memuat dateIso.
 * Minggu = 0, Senin = 1, ..., Sabtu = 6.
 */
export function getWeekStartSundayIso(dateIso: string): string {
  const utc = parseIsoDateUtc(dateIso);
  const dayOfWeek = utc.getUTCDay();
  if (dayOfWeek === 0) return dateIso;
  return shiftIsoDate(dateIso, -dayOfWeek);
}

export function buildCalendarDayMetaFromIso(
  dateIso: string,
  todayIso: string
): CalendarDayMeta {
  const utc = parseIsoDateUtc(dateIso);
  const year = utc.getUTCFullYear();
  const monthIndex = utc.getUTCMonth();
  const dayNumber = utc.getUTCDate();
  const weekdayIndex = utc.getUTCDay();

  return {
    dateIso,
    dayNumber,
    weekdayShort: WEEKDAY_SHORT_ID[weekdayIndex],
    fullDateLabel: `${WEEKDAY_FULL_ID[weekdayIndex]}, ${dayNumber} ${MONTH_SHORT_ID[monthIndex]} ${year}`,
    isToday: dateIso === todayIso,
  };
}
