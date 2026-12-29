// Server only: sessions (docs/V1/DESIGN.md 4.5). The cookie holds the token, the database its hash.
import "server-only";

import { and, eq, gt } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { sessions, users } from "@/lib/db/schema";
import { SESSION_COOKIE } from "./cookie";
import { clientIp } from "./rate-limit";
import { createToken, hashToken } from "./tokens";

export { SESSION_COOKIE };

const TIMEOUT_SECONDS = { "1h": 60 * 60, "1d": 24 * 60 * 60 } as const;

// maxAge 0 with an empty value removes the cookie.
export const sessionCookie = (value: string, maxAge: number) =>
  ({ name: SESSION_COOKIE, value, maxAge, httpOnly: true, secure: true, sameSite: "strict", path: "/" }) as const;

// Only shown to the user, never used to allow anything.
export const requestDevice = (headers: Headers) => ({
  ipAddress: clientIp(headers),
  userAgent: headers.get("user-agent")?.slice(0, 512) || null,
});

// Null when the password changed after it was checked, so a log in cannot outlive a reset that overtook it.
export async function createSession(
  user: { id: string; authHash: string },
  headers: Headers,
) {
  const { token, tokenHash } = createToken();

  return db.transaction(async (tx) => {
    // The share lock waits for a reset in progress, and makes a later one wait, so it sees this session.
    const [unchanged] = await tx
      .select({ timeout: users.sessionTimeout })
      .from(users)
      .where(and(eq(users.id, user.id), eq(users.authHash, user.authHash)))
      .for("share");
    if (!unchanged) return null;
    // Read under the lock, in case the setting was saved since the user was looked up.
    const maxAge = TIMEOUT_SECONDS[unchanged.timeout];

    await tx.insert(sessions).values({
      userId: user.id,
      tokenHash,
      ...requestDevice(headers),
      expiresAt: new Date(Date.now() + maxAge * 1000),
    });
    return sessionCookie(token, maxAge);
  });
}

// Null when there is no such session or it has expired. Does not count as activity.
export async function findSession(token: string) {
  const [session] = await db
    .select({ id: sessions.id, userId: sessions.userId, expiresAt: sessions.expiresAt, timeout: users.sessionTimeout, theme: users.theme })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())));
  return session ?? null;
}

// Activity: the session now ends one timeout from now. Returns the session's id and the cookie to send, or null.
export async function refreshSession(token: string) {
  const session = await findSession(token);
  if (!session) return null;

  return db.transaction(async (tx) => {
    // The share lock waits for a settings save in progress, so an old timeout cannot undo its cut.
    const [user] = await tx.select({ timeout: users.sessionTimeout }).from(users).where(eq(users.id, session.userId)).for("share");
    if (!user) return null;

    const now = new Date();
    const maxAge = TIMEOUT_SECONDS[user.timeout];
    // Checked again in the update, so a session that ended in between is not brought back.
    const updated = await tx
      .update(sessions)
      .set({ lastSeenAt: now, expiresAt: new Date(now.getTime() + maxAge * 1000) })
      .where(and(eq(sessions.id, session.id), gt(sessions.expiresAt, now)))
      .returning({ id: sessions.id });

    return updated.length ? { sessionId: session.id, cookie: sessionCookie(token, maxAge) } : null;
  });
}

// Saves both settings or neither. A new timeout cuts every session of the user to it at once, and never makes
// one longer.
export async function saveSettings(
  userId: string,
  { theme, sessionTimeout }: { theme?: "dark" | "light"; sessionTimeout?: keyof typeof TIMEOUT_SECONDS },
) {
  await db.transaction(async (tx) => {
    await tx.update(users).set({ theme, sessionTimeout }).where(eq(users.id, userId));
    if (!sessionTimeout) return;
    const end = new Date(Date.now() + TIMEOUT_SECONDS[sessionTimeout] * 1000);
    await tx.update(sessions).set({ expiresAt: end }).where(and(eq(sessions.userId, userId), gt(sessions.expiresAt, end)));
  });
}

export async function deleteSession(token: string) {
  await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
}
