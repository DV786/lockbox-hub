// Browser only: ends the session and forgets the vault key (docs/V1/UI_DESIGN.md 3.1).
import "client-only";

import { clearClipboard, whenClipboardCleared } from "@/lib/clipboard";
import { clearVaultKey } from "@/lib/crypto/key-store";
import { announceSessionEnd } from "./session-ended";

let loggingOut = false;
// So the session watcher does not report a deliberate logout as a timeout.
export const isLoggingOut = () => loggingOut;

// False when the server session may still be alive.
export async function logOut() {
  // First, so the key is gone even if the request fails.
  clearVaultKey();
  announceSessionEnd();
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

// The server says the session is over. A full page load, so nothing decrypted stays in memory; the copied secret
// is cleared first, because the load would drop its timer.
export async function leaveExpired() {
  clearVaultKey();
  if (!(await clearClipboard())) {
    // The retry lives in this page, so it is hidden, not replaced, until the clipboard could be cleared.
    document.body.style.visibility = "hidden";
    await whenClipboardCleared();
  }
  window.location.replace("/login?expired=1");
}

// The key is gone but the page is still there: after a reload, in a new tab or after a failed log out
// (docs/V1/DESIGN.md 4.5).
export async function leaveLocked() {
  await logOut();
  window.location.replace("/login?locked=1");
}
