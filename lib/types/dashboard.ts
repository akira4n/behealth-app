export type Gender = "male" | "female";

export type DashboardTheme = "mint" | "lavender";

// 4 Pilar resmi BeHealth — TANPA kategori "umum"
export type PillarCategory = "digital" | "body" | "fuel" | "soul";

export type OrbStatus = "done" | "active" | "dim";

export type HeatmapLevel = 0 | 1 | 2 | 3 | 4;

export interface DashboardTask {
  id: string;
  title: string;
  category: PillarCategory;
  meta: string;
  completed: boolean;
}

export interface CompletedTaskLog {
  id: string;
  title: string;
  category: PillarCategory;
  meta: string;
}

export interface CalendarDayMeta {
  dateIso: string;
  dayNumber: number;
  weekdayShort: string;
  fullDateLabel: string;
  isToday: boolean;
}

export interface CalendarDayRecord extends CalendarDayMeta {
  completedTasks: CompletedTaskLog[];
}

export interface BerandaStats {
  totalCount: number;
  completedCount: number;
  completionPercent: number;
  activePillarsCount: number;
  completedPillarsCount: number;
  pillarProgressPercent: number;
  isStreakSafe: boolean;
}

export interface BerandaSnapshot {
  user: {
    name: string;
    initial: string;
    motto: string;
    gender: Gender;
  };
  baseStreakDays: number;
  holidayQuotaLeft: number;
  holidayQuotaMax: number;
  tasks: DashboardTask[];
  history27Days: CalendarDayRecord[];
  todayMeta: CalendarDayMeta;
}
