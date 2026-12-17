import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type {
  BerandaStats,
  BodyUnit,
  DashboardTask,
  DashboardTheme,
  DigitalPresetKey,
  FuelPresetKey,
  FuelTrackerState,
  Gender,
  HeatmapLevel,
  MealSlot,
  OrbStatus,
  PillarCategory,
  SoulReadingType,
} from "@/lib/types/dashboard";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const PILLAR_LIST: readonly PillarCategory[] = [
  "digital",
  "body",
  "fuel",
  "soul",
] as const;

export const PILLAR_LABELS: Record<PillarCategory, string> = {
  digital: "Digital",
  body: "Body",
  fuel: "Fuel",
  soul: "Soul",
};

export interface PresetDefinition<K extends string> {
  key: K;
  title: string;
  defaultMeta: string;
  description: string;
}

export const DIGITAL_PRESETS: readonly PresetDefinition<DigitalPresetKey>[] = [
  {
    key: "eye_detox",
    title: "Istirahat Mata / Detox",
    defaultMeta: "15m Detox Layar",
    description:
      "Beri jeda mata dan istirahat sejenak dari layar gadget atau monitor.",
  },
  {
    key: "focus_work",
    title: "Fokus Kerja",
    defaultMeta: "25m Sesi Fokus",
    description:
      "Jalani sesi fokus kerja terstruktur dengan timer & penjaga tab.",
  },
] as const;

export const FUEL_PRESETS: readonly PresetDefinition<FuelPresetKey>[] = [
  {
    key: "water_2l",
    title: "Minum Air ±2 Liter / Hari",
    defaultMeta: "0/8 Gelas",
    description:
      "Pastikan asupan cairan harian tercukupi sekitar 2 liter (8 gelas air).",
  },
  {
    key: "healthy_meals_3x",
    title: "Makan Bergizi ±3x / Hari",
    defaultMeta: "0/3 Kali",
    description:
      "Penuhi nutrisi seimbang tiga kali sehari (pagi, siang, dan malam).",
  },
] as const;

export const MEAL_SLOTS: readonly { key: MealSlot; label: string }[] = [
  { key: "pagi", label: "Pagi" },
  { key: "siang", label: "Siang" },
  { key: "malam", label: "Malam" },
] as const;

export const SOUL_READING_OPTIONS: readonly {
  key: SoulReadingType;
  label: string;
  description: string;
  placeholder: string;
}[] = [
  {
    key: "buku",
    label: "Buku",
    description: "Catat progres membaca buku non-fiksi atau fiksi favoritmu.",
    placeholder: "Contoh: Atomic Habits",
  },
  {
    key: "kitab_suci",
    label: "Kitab Suci",
    description: "Catat halaman kitab suci yang kamu baca hari ini.",
    placeholder: "Contoh: Surah Al-Kahfi",
  },
  {
    key: "artikel",
    label: "Artikel",
    description: "Catat artikel, jurnal, atau esai yang selesai kamu baca.",
    placeholder: "Contoh: Menjaga Fokus di Era Digital",
  },
] as const;

export const SOUL_READING_LABELS: Record<SoulReadingType, string> = {
  buku: "Buku",
  kitab_suci: "Kitab Suci",
  artikel: "Artikel",
};

export const BODY_UNIT_OPTIONS: readonly { key: BodyUnit; label: string }[] = [
  { key: "menit", label: "Menit" },
  { key: "rep", label: "Rep" },
] as const;

export function formatBodyMetric(value: number, unit: BodyUnit): string {
  return `${value} ${unit}`;
}

export function formatSoulReadingMeta(
  readingType: SoulReadingType,
  pages: number
): string {
  return `${SOUL_READING_LABELS[readingType]} • ${pages} Halaman`;
}

export function resolveDashboardTheme(gender: Gender): DashboardTheme {
  return gender === "female" ? "lavender" : "mint";
}

export function getHeatmapLevel(completedCount: number): HeatmapLevel {
  if (completedCount <= 0) return 0;
  if (completedCount === 1) return 1;
  if (completedCount === 2) return 2;
  if (completedCount === 3) return 3;
  return 4;
}

export function calculateBerandaStats(tasks: DashboardTask[]): BerandaStats {
  const totalCount = tasks.length;
  const completedCount = tasks.filter((task) => task.completed).length;
  const completionPercent =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  let activePillarsCount = 0;
  let completedPillarsCount = 0;
  let partialRatioSum = 0;

  for (const pillar of PILLAR_LIST) {
    const pillarTasks = tasks.filter((task) => task.category === pillar);
    if (pillarTasks.length === 0) continue;

    activePillarsCount += 1;
    const pillarDone = pillarTasks.filter((task) => task.completed).length;

    // Pilar Digital & Body tuntas apabila minimal 1 sesi/aktivitas diselesaikan
    if (pillar === "digital" || pillar === "body") {
      if (pillarDone >= 1) {
        partialRatioSum += 1;
        completedPillarsCount += 1;
      }
      continue;
    }

    partialRatioSum += pillarDone / pillarTasks.length;

    if (pillarDone === pillarTasks.length) {
      completedPillarsCount += 1;
    }
  }

  const pillarProgressPercent =
    activePillarsCount === 0
      ? 0
      : Math.round((partialRatioSum / activePillarsCount) * 100);
  const isStreakSafe = completedPillarsCount >= 1;

  return {
    totalCount,
    completedCount,
    completionPercent,
    activePillarsCount,
    completedPillarsCount,
    pillarProgressPercent,
    isStreakSafe,
  };
}

export function deriveOrbStatuses(
  tasks: DashboardTask[],
  fuelTracker?: FuelTrackerState
): Record<PillarCategory, OrbStatus> {
  const statuses = {} as Record<PillarCategory, OrbStatus>;

  for (const pillar of PILLAR_LIST) {
    if (pillar === "fuel" && fuelTracker) {
      const mealsCount =
        (fuelTracker.mealsDone.pagi ? 1 : 0) +
        (fuelTracker.mealsDone.siang ? 1 : 0) +
        (fuelTracker.mealsDone.malam ? 1 : 0);

      if (fuelTracker.waterGlasses <= 0 && mealsCount <= 0) {
        statuses.fuel = "dim";
      } else if (fuelTracker.waterGlasses >= 8 && mealsCount >= 3) {
        statuses.fuel = "done";
      } else {
        statuses.fuel = "active";
      }
      continue;
    }

    const categoryTasks = tasks.filter((task) => task.category === pillar);
    if (categoryTasks.length === 0) {
      statuses[pillar] = "dim";
    } else if (
      pillar === "digital" || pillar === "body"
        ? categoryTasks.some((task) => task.completed)
        : categoryTasks.every((task) => task.completed)
    ) {
      statuses[pillar] = "done";
    } else {
      statuses[pillar] = "active";
    }
  }

  return statuses;
}
