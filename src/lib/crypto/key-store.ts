// Browser only. The vault key lives in this variable and nowhere else: never in storage or a cookie.
// It survives client-side navigation and is gone after a reload, so then the user logs in again.
import "client-only";

let vaultKey: CryptoKey | null = null;
let sessionId: string | undefined;

export const setVaultKey = (key: CryptoKey) => {
  vaultKey = key;
};
export const getVaultKey = () => vaultKey;
export const clearVaultKey = () => {
  vaultKey = null;
  sessionId = undefined;
};

// False when the server now answers for another session than the one this key was first used with.
export const isSameSession = (id: string) => {
  sessionId ??= id;
  return sessionId === id;
};
