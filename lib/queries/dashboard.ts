import "server-only";
import type { BerandaSnapshot, Gender } from "@/lib/types/dashboard";

/**
 * Ubah konstanta ini ("male" | "female") untuk menguji tampilan Beranda
 * laki-laki vs perempuan sebelum halaman pendaftaran akun & Auth dihubungkan.
 */
export const ACTIVE_MOCK_GENDER: Gender = "male";

const MOCK_BERANDA_BY_GENDER: Record<Gender, BerandaSnapshot> = {
  male: {
    user: {
      name: "Syawal",
      initial: "S",
      motto: "Lakukan, biasakan, pamerkan!",
      gender: "male",
    },
    streakDays: 12,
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
  },
  female: {
    user: {
      name: "Nadia",
      initial: "N",
      motto: "Lakukan, biasakan, pamerkan!",
      gender: "female",
    },
    streakDays: 14,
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
  };
}
