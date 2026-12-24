// Argon2id cost settings (docs/V1/DESIGN.md section 4.7: one config file, stored per user as kdf_params).
// No "client-only" here: the server also needs these to store and return kdf_params.

export type KdfParams = {
  memoryKiB: number;
  iterations: number;
  parallelism: number;
};

// Used for new accounts and password resets. Raising it does not affect existing users.
export const DEFAULT_KDF_PARAMS: KdfParams = { memoryKiB: 64 * 1024, iterations: 3, parallelism: 1 };

// The browser refuses anything weaker (OWASP minimum), so a tampered server response cannot make it
// send an auth key that is cheap to crack.
export const MIN_KDF_PARAMS: KdfParams = { memoryKiB: 19 * 1024, iterations: 2, parallelism: 1 };

// Also refused: settings so high that a corrupted or tampered kdf_params would freeze the browser.
// Raise these before raising the defaults above them.
export const MAX_KDF_PARAMS: KdfParams = { memoryKiB: 1024 * 1024, iterations: 10, parallelism: 4 };

export const SALT_BYTES = 16;
export const MASTER_KEY_BYTES = 32;

// Server-side hash of the auth key. The auth key is already a 256-bit derived value, not a password a
// person chose, so the OWASP minimum is enough and keeps login cheap on the server.
export const SERVER_HASH_PARAMS: KdfParams = { memoryKiB: 19 * 1024, iterations: 2, parallelism: 1 };
