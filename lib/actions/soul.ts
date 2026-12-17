"use server";

import { and, eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth/session";
import { getTodayIsoInTimeZone } from "@/lib/dashboard/date-utils";
import { getDb } from "@/lib/db";
import { dailyActivities } from "@/lib/db/schema";
import {
  soulReadingSchema,
  type SoulReadingInput,
} from "@/lib/validators/dashboard";

export async function addSoulReadingAction(
  input: SoulReadingInput
): Promise<{ id: string } | { error: string }> {
  const parsed = soulReadingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data bacaan Soul tidak valid.",
    };
  }

  const user = await requireUser();
  const db = getDb();
  const logDate = getTodayIsoInTimeZone(user.timezone);

  const [created] = await db
    .insert(dailyActivities)
    .values({
      userId: user.id,
      logDate,
      category: "soul",
      title: parsed.data.title,
      completed: true,
      soulType: parsed.data.readingType,
      soulPages: parsed.data.pages,
    })
    .returning({ id: dailyActivities.id });

  return { id: created.id };
}

export async function editSoulReadingAction(
  taskId: string,
  input: SoulReadingInput
): Promise<{ ok: true } | { error: string }> {
  const parsed = soulReadingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data bacaan Soul tidak valid.",
    };
  }

  const user = await requireUser();
  const db = getDb();

  await db
    .update(dailyActivities)
    .set({
      title: parsed.data.title,
      soulType: parsed.data.readingType,
      soulPages: parsed.data.pages,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(dailyActivities.id, taskId),
        eq(dailyActivities.userId, user.id),
        eq(dailyActivities.category, "soul")
      )
    );

  return { ok: true };
}

export async function deleteSoulReadingAction(
  taskId: string
): Promise<{ ok: true } | { error: string }> {
  const user = await requireUser();
  const db = getDb();

  await db
    .delete(dailyActivities)
    .where(
      and(eq(dailyActivities.id, taskId), eq(dailyActivities.userId, user.id))
    );

  return { ok: true };
}
