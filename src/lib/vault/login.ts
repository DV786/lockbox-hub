// Browser only: a saved login, and its encryption before it is sent (docs/DESIGN.md 4.4).
import "client-only";

import { encrypt } from "@/lib/crypto/aes";

export type Login = { name: string; url: string; username: string; password: string };

// Only http and https, so a saved address can safely become a link.
export function isWebAddress(value: string) {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

const toBase64 = (bytes: Uint8Array) => btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));

export async function sealLogin(key: CryptoKey, login: Login) {
  const { ciphertext, iv } = await encrypt(key, JSON.stringify(login));
  return { encryptedPayload: toBase64(ciphertext), iv: toBase64(iv) };
}
