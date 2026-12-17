import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt, ne } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { sessions, users } from "@/lib/db/schema";
import type { Gender } from "@/lib/types/dashboard";

export const SESSION_COOKIE_NAME = "behealth_session";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * ONE_DAY_MS;

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  gender: Gender;
  motto: string;
  timezone: string;
}

function hashToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

export async function createSession(
  userId: string,
  rememberMe: boolean
): Promise<void> {
  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const ttlMs = rememberMe ? THIRTY_DAYS_MS : ONE_DAY_MS;
  const expiresAt = new Date(Date.now() + ttlMs);

  const db = getDb();
  await db.insert(sessions).values({
    id: tokenHash,
    userId,
    rememberMe,
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const db = getDb();
  await io();
  const now = new Date();

  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      gender: users.gender,
      motto: users.motto,
      timezone: users.timezone,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.id, tokenHash), gt(sessions.expiresAt, now)))
    .limit(1);

  return rows[0] ?? null;
}

export async function requireUser(): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export async function destroyCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (rawToken) {
    const tokenHash = hashToken(rawToken);
    const db = getDb();
    await db.delete(sessions).where(eq(sessions.id, tokenHash));
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function destroyOtherUserSessions(userId: string): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const db = getDb();

  if (rawToken) {
    const currentHash = hashToken(rawToken);
    await db
      .delete(sessions)
      .where(and(eq(sessions.userId, userId), ne(sessions.id, currentHash)));
    return;
  }

  await db.delete(sessions).where(eq(sessions.userId, userId));
}
