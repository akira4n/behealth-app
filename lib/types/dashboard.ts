export type Gender = "male" | "female";

export type DashboardTheme = "mint" | "lavender";

// 4 Pilar resmi BeHealth — TANPA kategori "umum"
export type PillarCategory = "digital" | "body" | "fuel" | "soul";

export type OrbStatus = "done" | "active" | "dim";

export type HeatmapLevel = 0 | 1 | 2 | 3 | 4;

export type DigitalPresetKey = "eye_detox" | "focus_work";

export type FuelPresetKey = "water_2l" | "healthy_meals_3x";

export type MealSlot = "pagi" | "siang" | "malam";

export type SoulReadingType = "buku" | "kitab_suci" | "artikel";

export type BodyUnit = "menit" | "rep";

export type KanbanStatus = "todo" | "in_progress" | "done";

export type AiCoachMood = "default" | "tired" | "boost" | "gap";

export type AiCoachActionId =
  | "add_water"
  | "add_stretch"
  | "add_soul"
  | "open_fokus"
  | "open_recap";

export type AiCoachActionVariant = "emerald" | "blue" | "amber" | "outline";

export interface AiCoachAction {
  id: AiCoachActionId;
  label: string;
  variant: AiCoachActionVariant;
}

export interface AiCoachSnapshot {
  logDate: string;
  refreshCount: number;
  maxRefreshes: number;
  speech: string;
  burnoutSummary: string;
  actions: AiCoachAction[];
  source: "gemini" | "fallback";
  updatedAtIso: string;
}

export interface FocusKanbanCard {
  id: string;
  title: string;
  status: KanbanStatus;
}

export interface BodyMetric {
  value: number;
  unit: BodyUnit;
}

export interface SoulReadingMeta {
  readingType: SoulReadingType;
  pages: number;
}

export interface DashboardTask {
  id: string;
  title: string;
  category: PillarCategory;
  meta: string;
  completed: boolean;
  presetKey?: DigitalPresetKey | FuelPresetKey;
  bodyMetric?: BodyMetric;
  soulReading?: SoulReadingMeta;
}

export interface FuelTrackerState {
  waterGlasses: number; // 0..8 (target 8 gelas = ±2 Liter)
  mealsDone: Record<MealSlot, boolean>;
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
    email: string;
    initial: string;
    motto: string;
    gender: Gender;
  };
  baseStreakDays: number;
  holidayQuotaLeft: number;
  holidayQuotaMax: number;
  tasks: DashboardTask[];
  fuelTracker: FuelTrackerState;
  kanbanCards: FocusKanbanCard[];
  history27Days: CalendarDayRecord[];
  todayMeta: CalendarDayMeta;
  aiCoach: AiCoachSnapshot;
}
