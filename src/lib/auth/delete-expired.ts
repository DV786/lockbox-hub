// Server only: removes rows that can no longer be used. There is no scheduled job, so a log in does it.
import "server-only";

import { lt } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { emailVerificationTokens, passwordResetTokens, sessions } from "@/lib/db/schema";

export async function deleteExpired() {
  const now = new Date();
  for (const table of [sessions, passwordResetTokens, emailVerificationTokens]) {
    await db.delete(table).where(lt(table.expiresAt, now));
  }
}
