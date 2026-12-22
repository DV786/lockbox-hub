// Server only: password reset links (docs/DESIGN.md 4.6: 30 minutes, single use, only the newest works).
import "server-only";

import { and, eq, gt, isNull } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { passwordResetTokens as tokens, users } from "@/lib/db/schema";
import { appUrl } from "@/lib/email/app-url";
import { sendEmail } from "@/lib/email/send";
import { createToken, hashToken } from "./tokens";

const LIFETIME_MS = 30 * 60 * 1000;

// Does nothing for an unknown email. An unverified account gets a link too, so the owner of an address
// can take it back from someone else who signed up with it.
export async function requestReset(email: string) {
  const { token, tokenHash } = createToken();
  const link = `${appUrl()}/reset/${token}`;

  const found = await db.transaction(async (tx) => {
    // Locked, so two requests at once cannot both leave a working link.
    const [user] = await tx.select({ id: users.id }).from(users).where(eq(users.email, email)).for("update");
    if (!user) return false;
    await tx.delete(tokens).where(and(eq(tokens.userId, user.id), isNull(tokens.usedAt)));
    await tx.insert(tokens).values({ userId: user.id, tokenHash, expiresAt: new Date(Date.now() + LIFETIME_MS) });
    return true;
  });
  if (!found) return;

  // Copy: docs/UI_DESIGN.md 4.4.
  await sendEmail({
    to: email,
    subject: "Reset your Lockbox Hub master password",
    text: `Open this link to reset your master password:\n${link}\n\nResetting deletes all your saved logins.\nThe link works once and expires in 30 minutes.\nIf you did not ask for this, ignore this email.`,
  });
}

export async function isLiveResetToken(token: string) {
  const [row] = await db
    .select({ id: tokens.id })
    .from(tokens)
    .where(and(eq(tokens.tokenHash, hashToken(token)), isNull(tokens.usedAt), gt(tokens.expiresAt, new Date())));
  return Boolean(row);
}
