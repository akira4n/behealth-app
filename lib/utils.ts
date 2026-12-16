import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type {
  BerandaStats,
  DashboardTask,
  DashboardTheme,
  Gender,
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

export function calculateBerandaStats(tasks: DashboardTask[]): BerandaStats {
  const totalCount = tasks.length;
  const completedCount = tasks.filter((task) => task.completed).length;
  const energyPercent =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  const isStreakSafe = totalCount > 0 && completedCount / totalCount >= 0.5;

  return {
    totalCount,
    completedCount,
    energyPercent,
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
