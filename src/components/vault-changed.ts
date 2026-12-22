// The list stays on screen while logins are added or changed, so it is told to load again.
const listeners = new Set<() => void>();

export const vaultChanged = () => listeners.forEach((listener) => listener());

export function onVaultChanged(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
