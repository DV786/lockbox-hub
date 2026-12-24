// Server only: the two halves of log in (docs/V1/DESIGN.md 4.3).
import "server-only";

import { createHmac } from "node:crypto";
import { eq } from "drizzle-orm";
import { DEFAULT_KDF_PARAMS, SALT_BYTES, type KdfParams } from "@/lib/crypto/config";
import { db } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { getUnknownUserHash, verifyAuthKey } from "./password-hash";

// Same email, same salt, every time: a salt that changed would show the account does not exist.
function fakeSalt(email: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET is missing or too short.");
  return createHmac("sha256", secret).update(`fake-salt:${email}`).digest().subarray(0, SALT_BYTES);
}

export async function loginParams(email: string): Promise<{ kdfSalt: string; kdfParams: KdfParams }> {
  // Made for every request, so known and unknown emails do the same work.
  const fallback = fakeSalt(email);
  const [user] = await db
    .select({ kdfSalt: users.kdfSalt, kdfParams: users.kdfParams })
    .from(users)
    .where(eq(users.email, email));

  return {
    kdfSalt: (user?.kdfSalt ?? fallback).toString("base64"),
    kdfParams: user ? JSON.parse(user.kdfParams) : DEFAULT_KDF_PARAMS,
  };
}

// No user for an unknown email and for a wrong key: the caller cannot tell them apart. The id is only for the
// audit log, and is null for an unknown email.
export async function authenticate(email: string, authKey: Uint8Array) {
  const [user] = await db
    .select({
      id: users.id,
      authHash: users.authHash,
      emailVerifiedAt: users.emailVerifiedAt,
      wrappedVaultKey: users.wrappedVaultKey,
      sessionTimeout: users.sessionTimeout,
    })
    .from(users)
    .where(eq(users.email, email));

  const matches = await verifyAuthKey(authKey, user?.authHash ?? (await getUnknownUserHash()));
  return { userId: user?.id ?? null, user: user && matches ? user : null };
}
