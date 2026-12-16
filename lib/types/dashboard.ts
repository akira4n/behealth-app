export type Gender = "male" | "female";

export type DashboardTheme = "mint" | "lavender";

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
    gender: Gender;
  };
  streakDays: number;
  holidayQuotaLeft: number;
  holidayQuotaMax: number;
  tasks: DashboardTask[];
}
