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
  { title: "Fokus Kerja", category: "digital", meta: "25m Sesi Fokus" },
  { title: "Minum Air ±2 Liter / Hari", category: "fuel", meta: "8/8 Gelas" },
  { title: "Peregangan Leher & Bahu", category: "body", meta: "15 menit" },
  { title: "Atomic Habits", category: "soul", meta: "Buku • 12 Halaman" },
  { title: "Istirahat Mata / Detox", category: "digital", meta: "15m Detox Layar" },
  { title: "Push-up", category: "body", meta: "20 rep" },
  { title: "Makan Bergizi ±3x / Hari", category: "fuel", meta: "3/3 Kali" },
  { title: "Surah Al-Mulk", category: "soul", meta: "Kitab Suci • 3 Halaman" },
];

const FEMALE_HISTORY_POOL: readonly TaskTemplate[] = [
  { title: "Istirahat Mata / Detox", category: "digital", meta: "15m Detox Layar" },
  { title: "Minum Air ±2 Liter / Hari", category: "fuel", meta: "8/8 Gelas" },
  { title: "Yoga Ringan", category: "body", meta: "20 menit" },
  { title: "Filosofi Teras", category: "soul", meta: "Buku • 15 Halaman" },
  { title: "Fokus Kerja", category: "digital", meta: "25m Sesi Fokus" },
  { title: "Squat", category: "body", meta: "25 rep" },
  { title: "Makan Bergizi ±3x / Hari", category: "fuel", meta: "3/3 Kali" },
  {
    title: "Menjaga Kesehatan Mata di Era Layar",
    category: "soul",
    meta: "Artikel • 4 Halaman",
  },
];

// Contoh ekstra aktivitas Body multi-item di hari yang sama (untuk demonstrasi rowSpan di tabel riwayat)
const EXTRA_BODY_BY_DAYS_AGO: Record<
  Gender,
  Partial<Record<number, readonly TaskTemplate[]>>
> = {
  male: {
    1: [
      { title: "Berlari", category: "body", meta: "30 menit" },
      { title: "Berenang", category: "body", meta: "45 menit" },
      { title: "Bulu Tangkis", category: "body", meta: "60 menit" },
    ],
    3: [
      { title: "Push-up", category: "body", meta: "25 rep" },
      { title: "Sit-up", category: "body", meta: "30 rep" },
    ],
  },
  female: {
    1: [
      { title: "Yoga Ringan", category: "body", meta: "20 menit" },
      { title: "Pilates Peregangan", category: "body", meta: "25 menit" },
      { title: "Squat", category: "body", meta: "30 rep" },
    ],
    3: [
      { title: "Jalan Santai", category: "body", meta: "25 menit" },
      { title: "Plank", category: "body", meta: "3 menit" },
    ],
  },
};

// Contoh ekstra aktivitas Fuel multi-item di hari yang sama (untuk demonstrasi rowSpan di tabel riwayat Fuel)
const EXTRA_FUEL_BY_DAYS_AGO: Record<
  Gender,
  Partial<Record<number, readonly TaskTemplate[]>>
> = {
  male: {
    1: [
      { title: "Minum Air ±2 Liter / Hari", category: "fuel", meta: "8 gelas" },
      { title: "Makan Bergizi ±3x / Hari", category: "fuel", meta: "3 kali" },
    ],
    2: [
      { title: "Minum Air ±2 Liter / Hari", category: "fuel", meta: "6 gelas" },
      { title: "Makan Bergizi ±3x / Hari", category: "fuel", meta: "2 kali" },
    ],
    4: [
      { title: "Minum Air ±2 Liter / Hari", category: "fuel", meta: "8 gelas" },
      { title: "Makan Bergizi ±3x / Hari", category: "fuel", meta: "3 kali" },
    ],
  },
  female: {
    1: [
      { title: "Minum Air ±2 Liter / Hari", category: "fuel", meta: "8 gelas" },
      { title: "Makan Bergizi ±3x / Hari", category: "fuel", meta: "3 kali" },
    ],
    2: [
      { title: "Minum Air ±2 Liter / Hari", category: "fuel", meta: "7 gelas" },
      { title: "Makan Bergizi ±3x / Hari", category: "fuel", meta: "2 kali" },
    ],
    4: [
      { title: "Minum Air ±2 Liter / Hari", category: "fuel", meta: "8 gelas" },
      { title: "Makan Bergizi ±3x / Hari", category: "fuel", meta: "3 kali" },
    ],
  },
};

// Contoh ekstra aktivitas Soul multi-item di hari yang sama (mencakup Buku, Kitab Suci, dan Artikel)
const EXTRA_SOUL_BY_DAYS_AGO: Record<
  Gender,
  Partial<Record<number, readonly TaskTemplate[]>>
> = {
  male: {
    1: [
      { title: "Atomic Habits", category: "soul", meta: "Buku • 15 Halaman" },
      { title: "Surah Al-Mulk", category: "soul", meta: "Kitab Suci • 3 Halaman" },
      {
        title: "Tips Fokus Tanpa Distraksi",
        category: "soul",
        meta: "Artikel • 5 Halaman",
      },
    ],
    3: [
      { title: "Deep Work", category: "soul", meta: "Buku • 18 Halaman" },
      { title: "Surah Al-Kahfi", category: "soul", meta: "Kitab Suci • 6 Halaman" },
    ],
  },
  female: {
    1: [
      { title: "Filosofi Teras", category: "soul", meta: "Buku • 14 Halaman" },
      { title: "Surah Yasin", category: "soul", meta: "Kitab Suci • 4 Halaman" },
      {
        title: "Menjaga Kesehatan Mata di Era Layar",
        category: "soul",
        meta: "Artikel • 4 Halaman",
      },
    ],
    3: [
      { title: "Atomic Habits", category: "soul", meta: "Buku • 12 Halaman" },
      { title: "Surah Ar-Rahman", category: "soul", meta: "Kitab Suci • 3 Halaman" },
    ],
  },
};

// Contoh ekstra aktivitas Digital/Ruang Fokus multi-item di hari yang sama (untuk demonstrasi rowSpan di tabel riwayat)
const EXTRA_DIGITAL_BY_DAYS_AGO: Record<
  Gender,
  Partial<Record<number, readonly TaskTemplate[]>>
> = {
  male: {
    1: [
      { title: "Fokus Kerja", category: "digital", meta: "45m Sesi Fokus" },
      {
        title: "Istirahat Mata / Detox",
        category: "digital",
        meta: "15m Detox Layar",
      },
    ],
    2: [
      { title: "Fokus Kerja", category: "digital", meta: "1 Jam Sesi Fokus" },
      {
        title: "Istirahat Mata / Detox",
        category: "digital",
        meta: "20m Detox Layar",
      },
    ],
    4: [
      { title: "Fokus Kerja", category: "digital", meta: "25m Sesi Fokus" },
      {
        title: "Istirahat Mata / Detox",
        category: "digital",
        meta: "15m Detox Layar",
      },
    ],
  },
  female: {
    1: [
      { title: "Fokus Kerja", category: "digital", meta: "45m Sesi Fokus" },
      {
        title: "Istirahat Mata / Detox",
        category: "digital",
        meta: "20m Detox Layar",
      },
    ],
    2: [
      { title: "Fokus Kerja", category: "digital", meta: "1 Jam Sesi Fokus" },
      {
        title: "Istirahat Mata / Detox",
        category: "digital",
        meta: "15m Detox Layar",
      },
    ],
    4: [
      { title: "Fokus Kerja", category: "digital", meta: "25m Sesi Fokus" },
      {
        title: "Istirahat Mata / Detox",
        category: "digital",
        meta: "20m Detox Layar",
      },
    ],
  },
};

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

    const extraBody = EXTRA_BODY_BY_DAYS_AGO[gender][daysAgo];
    if (extraBody) {
      extraBody.forEach((item, extraIdx) => {
        if (
          !completedTasks.some(
            (existing) =>
              existing.category === "body" && existing.title === item.title
          )
        ) {
          completedTasks.push({
            id: `${gender}-${meta.dateIso}-body-${extraIdx + 1}`,
            title: item.title,
            category: item.category,
            meta: item.meta,
          });
        }
      });
    }

    const extraFuel = EXTRA_FUEL_BY_DAYS_AGO[gender][daysAgo];
    if (extraFuel) {
      extraFuel.forEach((item, extraIdx) => {
        if (
          !completedTasks.some(
            (existing) =>
              existing.category === "fuel" && existing.title === item.title
          )
        ) {
          completedTasks.push({
            id: `${gender}-${meta.dateIso}-fuel-${extraIdx + 1}`,
            title: item.title,
            category: item.category,
            meta: item.meta,
          });
        }
      });
    }

    const extraSoul = EXTRA_SOUL_BY_DAYS_AGO[gender][daysAgo];
    if (extraSoul) {
      extraSoul.forEach((item, extraIdx) => {
        if (
          !completedTasks.some(
            (existing) =>
              existing.category === "soul" && existing.title === item.title
          )
        ) {
          completedTasks.push({
            id: `${gender}-${meta.dateIso}-soul-${extraIdx + 1}`,
            title: item.title,
            category: item.category,
            meta: item.meta,
          });
        }
      });
    }

    const extraDigital = EXTRA_DIGITAL_BY_DAYS_AGO[gender][daysAgo];
    if (extraDigital) {
      extraDigital.forEach((item, extraIdx) => {
        if (
          !completedTasks.some(
            (existing) =>
              existing.category === "digital" && existing.title === item.title
          )
        ) {
          completedTasks.push({
            id: `${gender}-${meta.dateIso}-digital-${extraIdx + 1}`,
            title: item.title,
            category: item.category,
            meta: item.meta,
          });
        }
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
      email: "syawal@gmail.com",
      initial: "S",
      motto: "Lakukan, biasakan, pamerkan!",
      gender: "male",
    },
    baseStreakDays: 11,
    holidayQuotaLeft: 2,
    holidayQuotaMax: 2,
    tasks: [
      {
        id: "digital-focus_work",
        title: "Fokus Kerja",
        category: "digital",
        meta: "25m Sesi Fokus",
        completed: true,
        presetKey: "focus_work",
      },
      {
        id: "fuel-water_2l",
        title: "Minum Air ±2 Liter / Hari",
        category: "fuel",
        meta: "8/8 Gelas",
        completed: true,
        presetKey: "water_2l",
      },
      {
        id: "fuel-healthy_meals_3x",
        title: "Makan Bergizi ±3x / Hari",
        category: "fuel",
        meta: "2/3 Kali",
        completed: false,
        presetKey: "healthy_meals_3x",
      },
      {
        id: "body-1",
        title: "Peregangan Sore",
        category: "body",
        meta: "15 menit",
        completed: false,
        bodyMetric: {
          value: 15,
          unit: "menit",
        },
      },
    ],
    fuelTracker: {
      waterGlasses: 8,
      mealsDone: {
        pagi: true,
        siang: true,
        malam: false,
      },
    },
    history27Days: buildHistory27Days(
      "male",
      MALE_27_COUNTS,
      MALE_HISTORY_POOL
    ),
    todayMeta: TODAY_META,
  },
  female: {
    user: {
      name: "Nadia",
      email: "nadia@gmail.com",
      initial: "N",
      motto: "Lakukan, biasakan, pamerkan!",
      gender: "female",
    },
    baseStreakDays: 13,
    holidayQuotaLeft: 2,
    holidayQuotaMax: 2,
    tasks: [
      {
        id: "digital-eye_detox",
        title: "Istirahat Mata / Detox",
        category: "digital",
        meta: "15m Detox Layar",
        completed: true,
        presetKey: "eye_detox",
      },
      {
        id: "fuel-water_2l",
        title: "Minum Air ±2 Liter / Hari",
        category: "fuel",
        meta: "8/8 Gelas",
        completed: true,
        presetKey: "water_2l",
      },
      {
        id: "fuel-healthy_meals_3x",
        title: "Makan Bergizi ±3x / Hari",
        category: "fuel",
        meta: "3/3 Kali",
        completed: true,
        presetKey: "healthy_meals_3x",
      },
      {
        id: "body-f-1",
        title: "Yoga Ringan",
        category: "body",
        meta: "20 menit",
        completed: false,
        bodyMetric: {
          value: 20,
          unit: "menit",
        },
      },
    ],
    fuelTracker: {
      waterGlasses: 8,
      mealsDone: {
        pagi: true,
        siang: true,
        malam: true,
      },
    },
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
  const snapshot = MOCK_BERANDA_BY_GENDER[gender];
  return {
    ...snapshot,
    user: { ...snapshot.user },
    tasks: snapshot.tasks.map((task) => ({
      ...task,
      bodyMetric: task.bodyMetric ? { ...task.bodyMetric } : undefined,
      soulReading: task.soulReading ? { ...task.soulReading } : undefined,
    })),
    fuelTracker: {
      waterGlasses: snapshot.fuelTracker.waterGlasses,
      mealsDone: { ...snapshot.fuelTracker.mealsDone },
    },
    history27Days: snapshot.history27Days.map((day) => ({
      ...day,
      completedTasks: day.completedTasks.map((item) => ({ ...item })),
    })),
    todayMeta: { ...snapshot.todayMeta },
  };
}
