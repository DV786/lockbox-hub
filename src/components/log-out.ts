// Browser only: ends the session and forgets the vault key (docs/UI_DESIGN.md 3.1).
import "client-only";

import { clearVaultKey } from "@/lib/crypto/key-store";

// False when the server session may still be alive.
export async function logOut() {
  // First, so the key is gone even if the request fails.
  clearVaultKey();
  try {
    return (await fetch("/api/auth/logout", { method: "POST" })).ok;
  } catch {
    return false;
  }
}
