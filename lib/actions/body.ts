"use server";

import { and, eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth/session";
import { getTodayIsoInTimeZone } from "@/lib/dashboard/date-utils";
import { getDb } from "@/lib/db";
import { dailyActivities } from "@/lib/db/schema";
import { bodyTaskSchema, type BodyTaskInput } from "@/lib/validators/dashboard";

export async function addBodyTaskAction(
  input: BodyTaskInput
): Promise<{ id: string } | { error: string }> {
  const parsed = bodyTaskSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data aktivitas Body tidak valid.",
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
      category: "body",
      title: parsed.data.title,
      completed: false,
      bodyValue: parsed.data.value,
      bodyUnit: parsed.data.unit,
    })
    .returning({ id: dailyActivities.id });

  return { id: created.id };
}

export async function editBodyTaskAction(
  taskId: string,
  input: BodyTaskInput
): Promise<{ ok: true } | { error: string }> {
  const parsed = bodyTaskSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data aktivitas Body tidak valid.",
    };
  }

  const user = await requireUser();
  const db = getDb();

  await db
    .update(dailyActivities)
    .set({
      title: parsed.data.title,
      bodyValue: parsed.data.value,
      bodyUnit: parsed.data.unit,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(dailyActivities.id, taskId),
        eq(dailyActivities.userId, user.id),
        eq(dailyActivities.category, "body")
      )
    );

  return { ok: true };
}

export async function toggleBodyTaskAction(
  taskId: string,
  completed: boolean
): Promise<{ ok: true } | { error: string }> {
  const user = await requireUser();
  const db = getDb();

  await db
    .update(dailyActivities)
    .set({
      completed,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(dailyActivities.id, taskId),
        eq(dailyActivities.userId, user.id),
        eq(dailyActivities.category, "body")
      )
    );

  return { ok: true };
}

export async function deleteBodyTaskAction(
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
