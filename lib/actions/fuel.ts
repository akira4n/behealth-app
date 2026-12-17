"use server";

import { sql } from "drizzle-orm";
import { requireUser } from "@/lib/auth/session";
import { getTodayIsoInTimeZone } from "@/lib/dashboard/date-utils";
import { getDb } from "@/lib/db";
import { dailyFuelLogs } from "@/lib/db/schema";
import type { MealSlot } from "@/lib/types/dashboard";
import {
  setMealSlotSchema,
  setWaterGlassesSchema,
} from "@/lib/validators/dashboard";

export async function setWaterGlassesAction(
  glasses: number
): Promise<{ ok: true } | { error: string }> {
  const parsed = setWaterGlassesSchema.safeParse({ glasses });
  if (!parsed.success) {
    return { error: "Jumlah gelas air tidak valid." };
  }

  const user = await requireUser();
  const db = getDb();
  const logDate = getTodayIsoInTimeZone(user.timezone);

  await db
    .insert(dailyFuelLogs)
    .values({
      userId: user.id,
      logDate,
      waterGlasses: parsed.data.glasses,
    })
    .onConflictDoUpdate({
      target: [dailyFuelLogs.userId, dailyFuelLogs.logDate],
      set: {
        waterGlasses: parsed.data.glasses,
        updatedAt: sql`now()`,
      },
    });

  return { ok: true };
}

export async function setMealSlotAction(
  slot: MealSlot,
  done: boolean
): Promise<{ ok: true } | { error: string }> {
  const parsed = setMealSlotSchema.safeParse({ slot, done });
  if (!parsed.success) {
    return { error: "Data jadwal makan tidak valid." };
  }

  const user = await requireUser();
  const db = getDb();
  const logDate = getTodayIsoInTimeZone(user.timezone);

  const mealColumnUpdate =
    parsed.data.slot === "pagi"
      ? { mealPagi: parsed.data.done }
      : parsed.data.slot === "siang"
        ? { mealSiang: parsed.data.done }
        : { mealMalam: parsed.data.done };

  await db
    .insert(dailyFuelLogs)
    .values({
      userId: user.id,
      logDate,
      ...mealColumnUpdate,
    })
    .onConflictDoUpdate({
      target: [dailyFuelLogs.userId, dailyFuelLogs.logDate],
      set: {
        ...mealColumnUpdate,
        updatedAt: sql`now()`,
      },
    });

  return { ok: true };
}
