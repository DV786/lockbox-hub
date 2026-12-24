// Browser only: a copied secret is removed from the clipboard again (docs/V1/UI_DESIGN.md 7).
import "client-only";

export const CLEAR_AFTER_MS = 30_000;

let copied: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

// Reading is only tried when it is already allowed, so no permission question appears out of nowhere.
async function changedSinceCopy(value: string) {
  try {
    const permission = await navigator.permissions.query({ name: "clipboard-read" as PermissionName });
    return permission.state === "granted" && (await navigator.clipboard.readText()) !== value;
  } catch {
    return false;
  }
}

// Does nothing when there is no copy waiting. If the clipboard cannot be read, it is cleared anyway.
export async function clearClipboard() {
  const value = copied;
  if (value === null) return;
  clearTimeout(timer);

  try {
    if (!(await changedSinceCopy(value))) await navigator.clipboard.writeText("");
    // A newer copy may have arrived meanwhile: its own timer handles it.
    if (copied === value) copied = null;
    window.removeEventListener("focus", clearClipboard);
  } catch {
    // Browsers only allow this while the tab is focused: try again when the user comes back.
    window.addEventListener("focus", clearClipboard);
  }
}

export async function copySecret(value: string) {
  await navigator.clipboard.writeText(value);
  clearTimeout(timer);
  copied = value;
  timer = setTimeout(clearClipboard, CLEAR_AFTER_MS);
}
