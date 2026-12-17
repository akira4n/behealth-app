"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, destroyCurrentSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import {
  loginSchema,
  registerSchema,
  type LoginInput,
  type RegisterInput,
} from "@/lib/validators/auth";

export interface AuthActionResult {
  error?: string;
  fieldErrors?: Record<string, string>;
}

export async function registerAction(
  input: RegisterInput
): Promise<AuthActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { fieldErrors };
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const db = getDb();

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);

  if (existing.length > 0) {
    return {
      fieldErrors: {
        email: "Email ini sudah terdaftar. Silakan masuk.",
      },
    };
  }

  const passwordHash = await hashPassword(parsed.data.password);

  const [created] = await db
    .insert(users)
    .values({
      name: parsed.data.name,
      email: normalizedEmail,
      passwordHash,
      gender: parsed.data.gender,
    })
    .returning({ id: users.id });

  await createSession(created.id, true);
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function loginAction(
  input: LoginInput
): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { fieldErrors };
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const db = getDb();

  const rows = await db
    .select({
      id: users.id,
      passwordHash: users.passwordHash,
    })
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);

  const account = rows[0];
  if (!account) {
    return { error: "Email atau kata sandi salah." };
  }

  const valid = await verifyPassword(parsed.data.password, account.passwordHash);
  if (!valid) {
    return { error: "Email atau kata sandi salah." };
  }

  await createSession(account.id, parsed.data.rememberMe);
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function logoutAction(): Promise<{ ok: true }> {
  await destroyCurrentSession();
  revalidatePath("/", "layout");
  return { ok: true };
}
