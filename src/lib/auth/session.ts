// Server only: session creation (docs/DESIGN.md 4.5). The cookie holds the token, the database its hash.
import "server-only";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { sessions } from "@/lib/db/schema";
import { createToken, hashToken } from "./tokens";

export const SESSION_COOKIE = "session";

const TIMEOUT_SECONDS = { "1h": 60 * 60, "1d": 24 * 60 * 60 } as const;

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

  return {
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge,
  } as const;
}

export async function deleteSession(token: string) {
  await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
}
