// Browser only: decrypts the items from the vault API.
import "client-only";

import { decrypt } from "@/lib/crypto/aes";
import type { Login } from "./login";

export type StoredItem = { id: string; encryptedPayload: string; iv: string };

// name is null when the item cannot be opened. The list keeps nothing secret.
export type ListedItem = { id: string; name: string | null; url: string };

const fromBase64 = (value: string) => Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
const text = (value: unknown) => (typeof value === "string" ? value : "");

// Null when the item is damaged or was made with another key.
export async function openLogin(key: CryptoKey, { encryptedPayload, iv }: StoredItem): Promise<Login | null> {
  try {
    const payload = await decrypt(key, { ciphertext: fromBase64(encryptedPayload), iv: fromBase64(iv) });
    const { name, url, username, password } = JSON.parse(payload);
    if (typeof name !== "string") return null;
    return { name, url: text(url), username: text(username), password: text(password) };
  } catch {
    return null;
  }
}

// Sorted by name here, because the server cannot read names. Items that cannot be opened come last.
export async function openItems(key: CryptoKey, items: StoredItem[]): Promise<ListedItem[]> {
  const opened = await Promise.all(
    items.map(async (item) => {
      const login = await openLogin(key, item);
      return { id: item.id, name: login?.name ?? null, url: login?.url ?? "" };
    }),
  );
  return opened.sort((a, b) =>
    a.name === null || b.name === null ? Number(a.name === null) - Number(b.name === null) : a.name.localeCompare(b.name),
  );
}
