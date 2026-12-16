import "server-only";
import type { BerandaSnapshot } from "@/lib/types/dashboard";

const MOCK_BERANDA_SNAPSHOT: BerandaSnapshot = {
  user: {
    name: "Syawal",
    initial: "S",
    motto: "Lakukan, biasakan, pamerkan!",
    persona: "cowok",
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
};

export async function getTodayRhythm(): Promise<BerandaSnapshot> {
  // Deterministic mock snapshot for Tahap 1 (siap diganti query Drizzle/Neon nanti)
  return {
    ...MOCK_BERANDA_SNAPSHOT,
    user: { ...MOCK_BERANDA_SNAPSHOT.user },
    tasks: MOCK_BERANDA_SNAPSHOT.tasks.map((task) => ({ ...task })),
  };
}
