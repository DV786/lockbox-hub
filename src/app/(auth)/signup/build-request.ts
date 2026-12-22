// Browser only: turns the master password into what the server is allowed to see (docs/DESIGN.md 4.2).
import "client-only";

import { DEFAULT_KDF_PARAMS } from "@/lib/crypto/config";
import { splitMasterKey } from "@/lib/crypto/hkdf";
import { deriveMasterKey, generateSalt } from "@/lib/crypto/kdf";
import { createVaultKey } from "@/lib/crypto/vault-key";

const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));

export async function buildSignupRequest(email: string, password: string) {
  const salt = generateSalt();
  const masterKey = await deriveMasterKey(password, salt, DEFAULT_KDF_PARAMS);
  const { authKey, wrapKey } = await splitMasterKey(masterKey);
  // Sign up does not log in, so the usable vault key is not kept.
  const { wrappedVaultKey } = await createVaultKey(wrapKey);

  return {
    email,
    kdfSalt: toBase64(salt),
    kdfParams: DEFAULT_KDF_PARAMS,
    authKey: toBase64(authKey),
    wrappedVaultKey: toBase64(wrappedVaultKey),
  };
}
