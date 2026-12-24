// Server only: password reset links (docs/V1/DESIGN.md 4.6: 30 minutes, single use, only the newest works).
import "server-only";

import { and, eq, gt, isNull, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { passwordResetTokens as tokens, sessions, users, vaultItems } from "@/lib/db/schema";
import { appUrl } from "@/lib/email/app-url";
import { sendEmail } from "@/lib/email/send";
import { hashAuthKey } from "./password-hash";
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

  // Copy: docs/V1/UI_DESIGN.md 4.4.
  await sendEmail({
    to: email,
    subject: "Reset your Lockbox Hub master password",
    text: `Open this link to reset your master password:\n${link}\n\nResetting deletes all your saved logins.\nThe link works once and expires in 30 minutes.\nIf you did not ask for this, ignore this email.`,
  });
}

const live = (token: string) =>
  and(eq(tokens.tokenHash, hashToken(token)), isNull(tokens.usedAt), gt(tokens.expiresAt, new Date()));

export async function isLiveResetToken(token: string) {
  const [row] = await db.select({ id: tokens.id }).from(tokens).where(live(token));
  return Boolean(row);
}

type NewKeys = {
  kdfSalt: Buffer;
  kdfParams: { memoryKiB: number; iterations: number; parallelism: number };
  authKey: Buffer;
  wrappedVaultKey: Buffer;
};

// The server cannot decrypt, so the vault goes with the old keys. Returns the email, or null for a dead link.
export async function confirmReset(token: string, keys: NewKeys) {
  // Before the hashing below, which is the costly part.
  if (!(await isLiveResetToken(token))) return null;
  const authHash = await hashAuthKey(keys.authKey);

  return db.transaction(async (tx) => {
    // Marking the link used and checking it is one statement, so it cannot reset twice.
    const [used] = await tx.update(tokens).set({ usedAt: new Date() }).where(live(token)).returning({ userId: tokens.userId });
    if (!used) return null;

    const [user] = await tx
      .update(users)
      .set({
        authHash,
        kdfSalt: keys.kdfSalt,
        kdfParams: JSON.stringify(keys.kdfParams),
        wrappedVaultKey: keys.wrappedVaultKey,
        // The emailed link proves who owns the address. An earlier verification keeps its date.
        emailVerifiedAt: sql`coalesce(${users.emailVerifiedAt}, now())`,
      })
      .where(eq(users.id, used.userId))
      .returning({ email: users.email });
    await tx.delete(vaultItems).where(eq(vaultItems.userId, used.userId));
    await tx.delete(sessions).where(eq(sessions.userId, used.userId));
    return user.email;
  });
}
