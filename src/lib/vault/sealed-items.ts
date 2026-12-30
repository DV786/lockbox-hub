// Browser only: the encrypted items as the list last fetched them, so opening one needs no second request.
// Ciphertext only: nothing decrypted is kept here.
import "client-only";

import type { StoredItem } from "./open-items";

let items = new Map<string, StoredItem>();
let generation = 0;

export const sealedItem = (id: string) => items.get(id);

// After a change to the vault, so old values are never shown.
export function forgetSealedItems() {
  generation += 1;
  items = new Map();
}

// Call before the list request, and the result with its items. A list asked for before a change is not kept.
export function keepSealedItems() {
  const asked = generation;
  return (list: StoredItem[]) => {
    if (asked === generation) items = new Map(list.map((item) => [item.id, item]));
  };
}
