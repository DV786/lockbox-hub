// Server only. The auth key is hashed again, so a leaked database cannot be used to log in.
import "server-only";

import { argon2id } from "hash-wasm";
import { SALT_BYTES, SERVER_HASH_PARAMS } from "@/lib/crypto/config";

// Returns an encoded string that holds its own salt and settings, so they can be raised later.
export function hashAuthKey(authKey: Uint8Array): Promise<string> {
  return argon2id({
    password: authKey,
    salt: crypto.getRandomValues(new Uint8Array(SALT_BYTES)),
    memorySize: SERVER_HASH_PARAMS.memoryKiB,
    iterations: SERVER_HASH_PARAMS.iterations,
    parallelism: SERVER_HASH_PARAMS.parallelism,
    hashLength: 32,
    outputType: "encoded",
  });
}
