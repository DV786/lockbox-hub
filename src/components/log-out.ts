// Browser only: ends the session and forgets the vault key (docs/UI_DESIGN.md 3.1).
import "client-only";

import { clearClipboard } from "@/lib/clipboard";
import { clearVaultKey } from "@/lib/crypto/key-store";

let loggingOut = false;
// So the session watcher does not report a deliberate logout as a timeout.
export const isLoggingOut = () => loggingOut;

// False when the server session may still be alive.
export async function logOut() {
  // First, so the key is gone even if the request fails.
  clearVaultKey();
  // Now, while the tab is focused: the page load that follows would drop the 30 second timer.
  await clearClipboard();
  loggingOut = true;
  try {
    if ((await fetch("/api/auth/logout", { method: "POST" })).ok) return true;
  } catch {
    // No network: reported below.
  }
  loggingOut = false;
  return false;
}

// After a reload or in a new tab: still logged in, but nothing can be decrypted (docs/DESIGN.md 4.5).
export async function leaveLocked() {
  await logOut();
  window.location.replace("/login?locked=1");
}
