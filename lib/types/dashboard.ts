export type Persona = "cowok" | "cewek";

// 4 Pilar resmi BeHealth — TANPA kategori "umum"
export type PillarCategory = "digital" | "body" | "fuel" | "soul";

export type OrbStatus = "done" | "active" | "dim";

export interface DashboardTask {
  id: string;
  title: string;
  category: PillarCategory;
  meta: string;
  completed: boolean;
}

export interface BerandaStats {
  totalCount: number;
  completedCount: number;
  energyPercent: number;
  isStreakSafe: boolean;
}

export interface BerandaSnapshot {
  user: {
    name: string;
    initial: string;
    motto: string;
    persona: Persona;
  };
  streakDays: number;
  holidayQuotaLeft: number;
  holidayQuotaMax: number;
  tasks: DashboardTask[];
}
