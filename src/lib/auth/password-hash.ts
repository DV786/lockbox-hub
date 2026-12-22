// Server only. The auth key is hashed again, so a leaked database cannot be used to log in.
import "server-only";

import { argon2id, argon2Verify } from "hash-wasm";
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

export const verifyAuthKey = (authKey: Uint8Array, hash: string) => argon2Verify({ password: authKey, hash });

// Checked when an email has no account, so that answer takes as long as a wrong password.
let unknownUserHash: Promise<string> | undefined;
export const getUnknownUserHash = () => (unknownUserHash ??= hashAuthKey(crypto.getRandomValues(new Uint8Array(32))));
