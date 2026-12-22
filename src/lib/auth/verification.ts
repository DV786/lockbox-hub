// Server only: email verification links (docs/PRD.md: 24 hours, single use).
import "server-only";

import { and, eq, gt, isNull } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { emailVerificationTokens as tokens, users } from "@/lib/db/schema";
import { sendEmail } from "@/lib/email/send";
import { createToken, hashToken } from "./tokens";

const LIFETIME_MS = 24 * 60 * 60 * 1000;

// Never built from the request's Host header: a forged header would put the token on another site.
function appUrl() {
  const url = process.env.APP_URL || (process.env.NODE_ENV === "development" ? "http://localhost:5000" : "");
  if (!url) throw new Error("APP_URL is not set.");
  return url.replace(/\/+$/, "");
}

export async function sendVerification(userId: string, email: string) {
  const { token, tokenHash } = createToken();
  const link = `${appUrl()}/verify/${token}`;
  await db.insert(tokens).values({ userId, tokenHash, expiresAt: new Date(Date.now() + LIFETIME_MS) });

  // Copy: docs/UI_DESIGN.md 4.2.
  await sendEmail({
    to: email,
    subject: "Verify your email for Lockbox Hub",
    text: `Open this link to verify your account:\n${link}\n\nThe link works once and expires in 24 hours.\nIf you did not create an account, ignore this email.`,
  });
}

// Sends nothing for an unknown or already verified email.
export async function resendVerification(email: string) {
  const [user] = await db
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.email, email), isNull(users.emailVerifiedAt)));
  if (user) await sendVerification(user.id, email);
}

export async function verifyEmail(token: string) {
  return db.transaction(async (tx) => {
    const now = new Date();
    // Marking the token used and checking it is one statement, so it cannot be used twice.
    const [used] = await tx
      .update(tokens)
      .set({ usedAt: now })
      .where(and(eq(tokens.tokenHash, hashToken(token)), isNull(tokens.usedAt), gt(tokens.expiresAt, now)))
      .returning({ userId: tokens.userId });
    if (!used) return false;

    await tx.update(users).set({ emailVerifiedAt: now }).where(eq(users.id, used.userId));
    return true;
  });
}
