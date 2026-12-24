// Browser only: fresh key material for a new master password (docs/V1/DESIGN.md 4.2 and 4.6). Returns only what the
// server is allowed to see, as base64.
import "client-only";

import { DEFAULT_KDF_PARAMS } from "./config";
import { splitMasterKey } from "./hkdf";
import { deriveMasterKey, generateSalt } from "./kdf";
import { createVaultKey } from "./vault-key";

const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));

export async function createKeys(password: string) {
  const salt = generateSalt();
  const masterKey = await deriveMasterKey(password, salt, DEFAULT_KDF_PARAMS);
  const { authKey, wrapKey } = await splitMasterKey(masterKey);
  // Neither sign up nor reset logs in, so the usable vault key is not kept.
  const { wrappedVaultKey } = await createVaultKey(wrapKey);

  return {
    kdfSalt: toBase64(salt),
    kdfParams: DEFAULT_KDF_PARAMS,
    authKey: toBase64(authKey),
    wrappedVaultKey: toBase64(wrappedVaultKey),
  };
}
