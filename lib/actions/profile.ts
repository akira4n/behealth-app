"use server";

import { eq } from "drizzle-orm";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { destroyOtherUserSessions, requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import type { Gender } from "@/lib/types/dashboard";
import {
  changePasswordSchema,
  genderSchema,
  updateProfileNameSchema,
  type ChangePasswordInput,
} from "@/lib/validators/dashboard";

export async function updateProfileNameAction(
  name: string
): Promise<{ ok: true } | { error: string }> {
  const parsed = updateProfileNameSchema.safeParse({ name });
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Nama tidak valid.",
    };
  }

  const user = await requireUser();
  const db = getDb();

  await db
    .update(users)
    .set({
      name: parsed.data.name,
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));

  return { ok: true };
}

export async function updateProfileGenderAction(
  gender: Gender
): Promise<{ ok: true } | { error: string }> {
  const parsed = genderSchema.safeParse(gender);
  if (!parsed.success) {
    return { error: "Pilihan gender tidak valid." };
  }

  const user = await requireUser();
  const db = getDb();

  await db
    .update(users)
    .set({
      gender: parsed.data,
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));

  return { ok: true };
}

export async function changePasswordAction(
  input: ChangePasswordInput
): Promise<{ ok: true } | { error: string }> {
  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "Periksa kembali kata sandi kamu.",
    };
  }

  const user = await requireUser();
  const db = getDb();

  const rows = await db
    .select({ passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.id, user.id))
    .limit(1);

  const account = rows[0];
  if (!account) {
    return { error: "Akun tidak ditemukan." };
  }

  const valid = await verifyPassword(
    parsed.data.currentPassword,
    account.passwordHash
  );
  if (!valid) {
    return { error: "Kata sandi lama tidak sesuai." };
  }

  const newHash = await hashPassword(parsed.data.newPassword);

  await db
    .update(users)
    .set({
      passwordHash: newHash,
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));

  await destroyOtherUserSessions(user.id);
  return { ok: true };
}
