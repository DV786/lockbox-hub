// Browser only: decrypts the items from GET /api/vault/items for the list.
import "client-only";

import { decrypt } from "@/lib/crypto/aes";

export type StoredItem = { id: string; encryptedPayload: string; iv: string };

// name is null when the item cannot be opened. The list keeps nothing secret.
export type ListedItem = { id: string; name: string | null; url: string };

const fromBase64 = (value: string) => Uint8Array.from(atob(value), (c) => c.charCodeAt(0));

async function open(key: CryptoKey, { id, encryptedPayload, iv }: StoredItem): Promise<ListedItem> {
  try {
    const payload = await decrypt(key, { ciphertext: fromBase64(encryptedPayload), iv: fromBase64(iv) });
    const { name, url } = JSON.parse(payload);
    if (typeof name === "string") return { id, name, url: typeof url === "string" ? url : "" };
  } catch {
    // Damaged or made with another key: only this row says so.
  }
  return { id, name: null, url: "" };
}

// Sorted by name here, because the server cannot read names. Items that cannot be opened come last.
export async function openItems(key: CryptoKey, items: StoredItem[]): Promise<ListedItem[]> {
  const opened = await Promise.all(items.map((item) => open(key, item)));
  return opened.sort((a, b) =>
    a.name === null || b.name === null ? Number(a.name === null) - Number(b.name === null) : a.name.localeCompare(b.name),
  );
}
