"use server";

import { and, eq, sql } from "drizzle-orm";
import { requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { focusKanbanCards } from "@/lib/db/schema";
import type { KanbanStatus } from "@/lib/types/dashboard";
import {
  kanbanCardSchema,
  kanbanStatusSchema,
} from "@/lib/validators/dashboard";

export async function addKanbanCardAction(
  title: string
): Promise<{ id: string } | { error: string }> {
  const parsed = kanbanCardSchema.safeParse({ title });
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Judul tugas tidak valid.",
    };
  }

  const user = await requireUser();
  const db = getDb();

  const [maxPosRow] = await db
    .select({
      maxPos: sql<number>`coalesce(max(${focusKanbanCards.position}), -1)`,
    })
    .from(focusKanbanCards)
    .where(
      and(
        eq(focusKanbanCards.userId, user.id),
        eq(focusKanbanCards.status, "todo")
      )
    );

  const nextPos = Number(maxPosRow?.maxPos ?? -1) + 1;

  const [created] = await db
    .insert(focusKanbanCards)
    .values({
      userId: user.id,
      title: parsed.data.title,
      status: "todo",
      position: nextPos,
    })
    .returning({ id: focusKanbanCards.id });

  return { id: created.id };
}

export async function moveKanbanCardAction(
  cardId: string,
  status: KanbanStatus
): Promise<{ ok: true } | { error: string }> {
  const parsed = kanbanStatusSchema.safeParse(status);
  if (!parsed.success) {
    return { error: "Status kolom Kanban tidak valid." };
  }

  const user = await requireUser();
  const db = getDb();

  await db
    .update(focusKanbanCards)
    .set({
      status: parsed.data,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(focusKanbanCards.id, cardId),
        eq(focusKanbanCards.userId, user.id)
      )
    );

  return { ok: true };
}

export async function editKanbanCardAction(
  cardId: string,
  title: string
): Promise<{ ok: true } | { error: string }> {
  const parsed = kanbanCardSchema.safeParse({ title });
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Judul tugas tidak valid.",
    };
  }

  const user = await requireUser();
  const db = getDb();

  await db
    .update(focusKanbanCards)
    .set({
      title: parsed.data.title,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(focusKanbanCards.id, cardId),
        eq(focusKanbanCards.userId, user.id)
      )
    );

  return { ok: true };
}

export async function deleteKanbanCardAction(
  cardId: string
): Promise<{ ok: true } | { error: string }> {
  const user = await requireUser();
  const db = getDb();

  await db
    .delete(focusKanbanCards)
    .where(
      and(
        eq(focusKanbanCards.id, cardId),
        eq(focusKanbanCards.userId, user.id)
      )
    );

  return { ok: true };
}

export async function clearDoneKanbanCardsAction(): Promise<
  { ok: true } | { error: string }
> {
  const user = await requireUser();
  const db = getDb();

  await db
    .delete(focusKanbanCards)
    .where(
      and(
        eq(focusKanbanCards.userId, user.id),
        eq(focusKanbanCards.status, "done")
      )
    );

  return { ok: true };
}
