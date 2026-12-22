// Browser only: the master password and master key must never reach the server.
import "client-only";

import { argon2id } from "hash-wasm";
import { DEFAULT_KDF_PARAMS, MASTER_KEY_BYTES, MIN_KDF_PARAMS, SALT_BYTES, type KdfParams } from "./config";

export function generateSalt(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(SALT_BYTES));
}

export async function deriveMasterKey(
  password: string,
  salt: Uint8Array,
  params: KdfParams = DEFAULT_KDF_PARAMS,
): Promise<Uint8Array> {
  if (salt.length < SALT_BYTES) throw new Error("Salt is too short.");
  // Written as "not at least", so a missing or non-numeric value is rejected too.
  for (const key of ["memoryKiB", "iterations", "parallelism"] as const) {
    if (!(params[key] >= MIN_KDF_PARAMS[key])) throw new Error("Key derivation settings are too weak.");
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
