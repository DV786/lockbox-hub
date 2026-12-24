// Browser only: the master key and wrap key must never reach the server.
import "client-only";

import { MASTER_KEY_BYTES } from "./config";

export type SplitKeys = {
  // Sent to the server at sign up, login and reset.
  authKey: Uint8Array;
  // Wraps the vault key. Not extractable, so no script can read its bytes.
  wrapKey: CryptoKey;
};

// HKDF-SHA-256 (docs/V1/DESIGN.md section 4.1). The salt is empty because Argon2id already salted
// the master key. The purpose strings must never change: existing accounts depend on them.
const hkdf = (purpose: "auth" | "wrap"): HkdfParams => ({
  name: "HKDF",
  hash: "SHA-256",
  salt: new Uint8Array(0),
  info: new TextEncoder().encode(purpose),
});

export async function splitMasterKey(masterKey: Uint8Array): Promise<SplitKeys> {
  if (masterKey.length !== MASTER_KEY_BYTES) throw new Error("Master key has the wrong length.");

  const base = await crypto.subtle.importKey("raw", new Uint8Array(masterKey), "HKDF", false, [
    "deriveBits",
    "deriveKey",
  ]);
  const authKey = new Uint8Array(await crypto.subtle.deriveBits(hkdf("auth"), base, 256));
  const wrapKey = await crypto.subtle.deriveKey(
    hkdf("wrap"),
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["wrapKey", "unwrapKey"],
  );

  return { authKey, wrapKey };
}
