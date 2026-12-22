// Server only: sessions (docs/DESIGN.md 4.5). The cookie holds the token, the database its hash.
import "server-only";

import { and, eq, gt } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { sessions, users } from "@/lib/db/schema";
import { createToken, hashToken } from "./tokens";

export const SESSION_COOKIE = "session";

const TIMEOUT_SECONDS = { "1h": 60 * 60, "1d": 24 * 60 * 60 } as const;

// maxAge 0 with an empty value removes the cookie.
export const sessionCookie = (value: string, maxAge: number) =>
  ({ name: SESSION_COOKIE, value, maxAge, httpOnly: true, secure: true, sameSite: "strict", path: "/" }) as const;

export async function createSession(userId: string, timeout: keyof typeof TIMEOUT_SECONDS, headers: Headers) {
  const { token, tokenHash } = createToken();
  const maxAge = TIMEOUT_SECONDS[timeout];

  await db.insert(sessions).values({
    userId,
    tokenHash,
    // Vercel puts the client address first. Only shown to the user, never used to allow anything.
    ipAddress: headers.get("x-forwarded-for")?.split(",")[0].trim().slice(0, 64) || null,
    userAgent: headers.get("user-agent")?.slice(0, 512) || null,
    expiresAt: new Date(Date.now() + maxAge * 1000),
  });

  return sessionCookie(token, maxAge);
}

// Null when there is no such session or it has expired. Does not count as activity.
export async function findSession(token: string) {
  const [session] = await db
    .select({ id: sessions.id, userId: sessions.userId, expiresAt: sessions.expiresAt, timeout: users.sessionTimeout })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())));
  return session ?? null;
}

// Activity: the session now ends one timeout from now. Returns the cookie to send, or null.
export async function refreshSession(token: string) {
  const session = await findSession(token);
  if (!session) return null;

  const now = new Date();
  const maxAge = TIMEOUT_SECONDS[session.timeout];
  // Checked again in the update, so a session that ended in between is not brought back.
  const updated = await db
    .update(sessions)
    .set({ lastSeenAt: now, expiresAt: new Date(now.getTime() + maxAge * 1000) })
    .where(and(eq(sessions.id, session.id), gt(sessions.expiresAt, now)))
    .returning({ id: sessions.id });

  return updated.length ? sessionCookie(token, maxAge) : null;
}

export async function deleteSession(token: string) {
  await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
}
