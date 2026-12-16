import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type {
  BerandaStats,
  DashboardTask,
  DashboardTheme,
  Gender,
  HeatmapLevel,
  OrbStatus,
  PillarCategory,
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
  tasks: DashboardTask[]
): Record<PillarCategory, OrbStatus> {
  const statuses = {} as Record<PillarCategory, OrbStatus>;

  for (const pillar of PILLAR_LIST) {
    const categoryTasks = tasks.filter((task) => task.category === pillar);
    if (categoryTasks.length === 0) {
      statuses[pillar] = "dim";
    } else if (categoryTasks.every((task) => task.completed)) {
      statuses[pillar] = "done";
    } else {
      statuses[pillar] = "active";
    }
  }

  return statuses;
}
