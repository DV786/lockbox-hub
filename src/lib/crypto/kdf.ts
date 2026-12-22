// Browser only: the master password and master key must never reach the server.
import "client-only";

import { argon2id } from "hash-wasm";
import { MASTER_KEY_BYTES, MAX_KDF_PARAMS, MIN_KDF_PARAMS, SALT_BYTES, type KdfParams } from "./config";

export function generateSalt(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(SALT_BYTES));
}

// params has no default on purpose: sign up and reset pass DEFAULT_KDF_PARAMS, and login must pass the
// user's stored settings, or raising the defaults would lock existing users out.
export async function deriveMasterKey(
  password: string,
  salt: Uint8Array,
  params: KdfParams,
): Promise<Uint8Array> {
  if (salt.length < SALT_BYTES) throw new Error("Salt is too short.");
  // Written as "not at least" and "not at most", so a missing or non-numeric value is rejected too.
  for (const key of ["memoryKiB", "iterations", "parallelism"] as const) {
    if (!(params[key] >= MIN_KDF_PARAMS[key])) throw new Error("Key derivation settings are too weak.");
    if (!(params[key] <= MAX_KDF_PARAMS[key])) throw new Error("Key derivation settings are too high.");
  }

  return argon2id({
    // The same password can be encoded differently on different devices. Normalize it so
    // that it always gives the same key.
    password: password.normalize("NFC"),
    salt,
    memorySize: params.memoryKiB,
    iterations: params.iterations,
    parallelism: params.parallelism,
    hashLength: MASTER_KEY_BYTES,
    outputType: "binary",
  });
}
