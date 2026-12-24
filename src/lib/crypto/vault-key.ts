// Browser only: the vault key must never reach the server unwrapped.
import "client-only";

const IV_BYTES = 12;
// IV, then the 32-byte key encrypted, then the 16-byte tag (docs/V1/DESIGN.md section 3).
const WRAPPED_BYTES = IV_BYTES + 32 + 16;

export type NewVaultKey = {
  vaultKey: CryptoKey;
  // Stored on the server as users.wrapped_vault_key.
  wrappedVaultKey: Uint8Array;
};

// Used at sign up and at password reset.
export async function createVaultKey(wrapKey: CryptoKey): Promise<NewVaultKey> {
  // A key has to be extractable to be wrapped, so this copy never leaves this function.
  const extractable = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, [
    "encrypt",
    "decrypt",
  ]);
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const wrapped = await crypto.subtle.wrapKey("raw", extractable, wrapKey, { name: "AES-GCM", iv });

  const wrappedVaultKey = new Uint8Array(WRAPPED_BYTES);
  wrappedVaultKey.set(iv);
  wrappedVaultKey.set(new Uint8Array(wrapped), IV_BYTES);

  return { vaultKey: await unwrapVaultKey(wrapKey, wrappedVaultKey), wrappedVaultKey };
}

// Rejects if the wrap key is wrong (wrong master password) or the stored bytes were changed.
export async function unwrapVaultKey(wrapKey: CryptoKey, wrappedVaultKey: Uint8Array): Promise<CryptoKey> {
  if (wrappedVaultKey.length !== WRAPPED_BYTES) throw new Error("Wrapped vault key has the wrong length.");

  return crypto.subtle.unwrapKey(
    "raw",
    new Uint8Array(wrappedVaultKey.subarray(IV_BYTES)),
    wrapKey,
    { name: "AES-GCM", iv: new Uint8Array(wrappedVaultKey.subarray(0, IV_BYTES)) },
    { name: "AES-GCM", length: 256 },
    // Not extractable: a script can use the vault key while it is in memory, but cannot read it.
    false,
    ["encrypt", "decrypt"],
  );
}
