// Browser only: plaintext vault data must never reach the server.
import "client-only";

// The size AES-GCM is designed for.
const IV_BYTES = 12;

export type Encrypted = {
  // Includes the 16-byte authentication tag at the end.
  ciphertext: Uint8Array;
  iv: Uint8Array;
};

export async function encrypt(key: CryptoKey, plaintext: string): Promise<Encrypted> {
  // A new IV on every call. Reusing one with the same key breaks AES-GCM.
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(plaintext));
  return { ciphertext: new Uint8Array(ciphertext), iv };
}

// Rejects if the key is wrong or the ciphertext or IV was changed.
export async function decrypt(key: CryptoKey, { ciphertext, iv }: Encrypted): Promise<string> {
  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: new Uint8Array(iv) },
    key,
    new Uint8Array(ciphertext),
  );
  return new TextDecoder().decode(plaintext);
}
