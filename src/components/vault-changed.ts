import { forgetSealedItems } from "@/lib/vault/sealed-items";

// The list stays on screen while logins are added or changed, so it is told to load again.
const listeners = new Set<() => void>();

export function vaultChanged() {
  // First, so nothing opens the values from before the change.
  forgetSealedItems();
  listeners.forEach((listener) => listener());
}

export function onVaultChanged(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
