import "server-only";
import type {
  BerandaSnapshot,
  CalendarDayMeta,
  CalendarDayRecord,
  CompletedTaskLog,
  Gender,
  PillarCategory,
} from "@/lib/types/dashboard";

/**
 * Ubah konstanta ini ("male" | "female") untuk menguji tampilan Beranda
 * laki-laki vs perempuan sebelum halaman pendaftaran akun & Auth dihubungkan.
 */
export const ACTIVE_MOCK_GENDER: Gender = "male";

const WEEKDAY_SHORT_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"] as const;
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

// Tanggal jangkar deterministik (aman untuk Next.js 16 cacheComponents prerender)
const ANCHOR_YEAR = 2026;
const ANCHOR_MONTH_INDEX = 11; // Desember (0-indexed)
const ANCHOR_DAY = 16;

function buildCalendarDayMeta(daysAgo: number): CalendarDayMeta {
  const utcDate = new Date(
    Date.UTC(ANCHOR_YEAR, ANCHOR_MONTH_INDEX, ANCHOR_DAY - daysAgo)
  );
  const year = utcDate.getUTCFullYear();
  const monthIndex = utcDate.getUTCMonth();
  const dayNumber = utcDate.getUTCDate();
  const weekdayIndex = utcDate.getUTCDay();

  const mm = String(monthIndex + 1).padStart(2, "0");
  const dd = String(dayNumber).padStart(2, "0");

  return {
    dateIso: `${year}-${mm}-${dd}`,
    dayNumber,
    weekdayShort: WEEKDAY_SHORT_ID[weekdayIndex],
    fullDateLabel: `${WEEKDAY_FULL_ID[weekdayIndex]}, ${dayNumber} ${MONTH_SHORT_ID[monthIndex]} ${year}`,
    isToday: daysAgo === 0,
  };
}

interface TaskTemplate {
  title: string;
  category: PillarCategory;
  meta: string;
}

const MALE_HISTORY_POOL: readonly TaskTemplate[] = [
  { title: "Coding UI", category: "digital", meta: "45m" },
  { title: "Minum 2L Air", category: "fuel", meta: "8/8 Gelas" },
  { title: "Peregangan Leher & Bahu", category: "body", meta: "15m" },
  { title: "Jurnal Syukur Malam", category: "soul", meta: "10m" },
  { title: "Jeda Mata 20-20-20", category: "digital", meta: "4 Sesi" },
  { title: "Jalan Santai Sore", category: "body", meta: "20m" },
  { title: "Hidrasi Pagi", category: "fuel", meta: "500ml" },
  { title: "Latihan Napas Tenang", category: "soul", meta: "5m" },
];

const FEMALE_HISTORY_POOL: readonly TaskTemplate[] = [
  { title: "Desain Presentasi", category: "digital", meta: "40m" },
  { title: "Minum 2L Air", category: "fuel", meta: "8/8 Gelas" },
  { title: "Yoga Ringan", category: "body", meta: "20m" },
  { title: "Refleksi Malam", category: "soul", meta: "10m" },
  { title: "Jeda Mata 20-20-20", category: "digital", meta: "3 Sesi" },
  { title: "Pilates Peregangan", category: "body", meta: "25m" },
  { title: "Infused Water Pagi", category: "fuel", meta: "600ml" },
  { title: "Meditasi Fokus", category: "soul", meta: "8m" },
];

// Pola jumlah task selesai untuk 27 hari sebelum hari ini (mencakup semua level 0..4)
const MALE_27_COUNTS: readonly number[] = [
  2, 3, 1, 4, 2, 0, 2,
  3, 2, 4, 3, 1, 2, 0,
  3, 4, 2, 1, 3, 2, 4,
  3, 4, 2, 3, 4, 1,
];

const FEMALE_27_COUNTS: readonly number[] = [
  3, 2, 4, 1, 3, 2, 0,
  4, 3, 2, 4, 2, 1, 3,
  0, 3, 4, 2, 3, 4, 1,
  2, 4, 3, 4, 2, 3,
];

function buildHistory27Days(
  gender: Gender,
  counts: readonly number[],
  pool: readonly TaskTemplate[]
): CalendarDayRecord[] {
  return counts.map((count, index) => {
    const daysAgo = 27 - index;
    const meta = buildCalendarDayMeta(daysAgo);
    const completedTasks: CompletedTaskLog[] = [];

    for (let i = 0; i < count; i++) {
      const template = pool[(index + i) % pool.length];
      completedTasks.push({
        id: `${gender}-${meta.dateIso}-${i + 1}`,
        title: template.title,
        category: template.category,
        meta: template.meta,
      });
    }

    return {
      ...meta,
      completedTasks,
    };
  });
}

const TODAY_META = buildCalendarDayMeta(0);

const MOCK_BERANDA_BY_GENDER: Record<Gender, BerandaSnapshot> = {
  male: {
    user: {
      name: "Syawal",
      initial: "S",
      motto: "Lakukan, biasakan, pamerkan!",
      gender: "male",
    },
    baseStreakDays: 11,
    holidayQuotaLeft: 2,
    holidayQuotaMax: 2,
    tasks: [
      {
        id: "task-1",
        title: "Coding UI",
        category: "digital",
        meta: "45m",
        completed: true,
      },
      {
        id: "task-2",
        title: "Minum 2L Air",
        category: "fuel",
        meta: "5/8 Gelas",
        completed: true,
      },
      {
        id: "task-3",
        title: "Peregangan Sore",
        category: "body",
        meta: "15m",
        completed: false,
      },
    ],
    history27Days: buildHistory27Days(
      "male",
      MALE_27_COUNTS,
      MALE_HISTORY_POOL
    ),
    todayMeta: TODAY_META,
  },
  female: {
    user: {
      name: "Wina",
      initial: "W",
      motto: "Lakukan, biasakan, pamerkan!",
      gender: "female",
    },
    baseStreakDays: 13,
    holidayQuotaLeft: 2,
    holidayQuotaMax: 2,
    tasks: [
      {
        id: "task-f-1",
        title: "Desain Presentasi",
        category: "digital",
        meta: "40m",
        completed: true,
      },
      {
        id: "task-f-2",
        title: "Minum 2L Air",
        category: "fuel",
        meta: "6/8 Gelas",
        completed: true,
      },
      {
        id: "task-f-3",
        title: "Yoga Ringan",
        category: "body",
        meta: "20m",
        completed: false,
      },
    ],
    history27Days: buildHistory27Days(
      "female",
      FEMALE_27_COUNTS,
      FEMALE_HISTORY_POOL
    ),
    todayMeta: TODAY_META,
  },
};

export async function getTodayRhythm(
  gender: Gender = ACTIVE_MOCK_GENDER
): Promise<BerandaSnapshot> {
  // Deterministic mock snapshot per gender (siap diganti query Drizzle/Neon dari session user)
  const snapshot = MOCK_BERANDA_BY_GENDER[gender];
  return {
    ...snapshot,
    user: { ...snapshot.user },
    tasks: snapshot.tasks.map((task) => ({ ...task })),
    history27Days: snapshot.history27Days.map((day) => ({
      ...day,
      completedTasks: day.completedTasks.map((item) => ({ ...item })),
    })),
    todayMeta: { ...snapshot.todayMeta },
  };
}
