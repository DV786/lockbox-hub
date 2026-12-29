// Browser only: a copied secret is removed from the clipboard again (docs/V1/UI_DESIGN.md 7).
import "client-only";

export const CLEAR_AFTER_MS = 30_000;

let copied: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const waiting: (() => void)[] = [];

// Events after which a browser may allow the write: the tab is focused again, or the user acts on the page.
const RETRY_ON = ["focus", "pointerdown", "keydown"];

// Asks "Leave site?" while a clear is still owed, since closing the tab would drop it.
function holdPage(event: Event) {
  event.preventDefault();
}

function retryLater(on: boolean) {
  const change = on ? "addEventListener" : "removeEventListener";
  for (const type of RETRY_ON) window[change](type, clearClipboard);
  window[change]("beforeunload", holdPage);
}

// Resolves once no copy is waiting to be cleared.
export const whenClipboardCleared = () =>
  new Promise<void>((resolve) => (copied === null ? resolve() : waiting.push(resolve)));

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
// False when the browser refused: it is then tried again on the next focus, click or key.
export async function clearClipboard() {
  const value = copied;
  if (value === null) return true;
  clearTimeout(timer);

  try {
    if (!(await changedSinceCopy(value))) await navigator.clipboard.writeText("");
    // A newer copy may have arrived meanwhile: its own timer handles it.
    if (copied === value) copied = null;
    retryLater(false);
    if (copied === null) waiting.splice(0).forEach((resolve) => resolve());
    return true;
  } catch {
    // Browsers only allow this while the tab is focused, and some only during a click or key press.
    retryLater(true);
    return false;
  }
}

export async function copySecret(value: string) {
  await navigator.clipboard.writeText(value);
  clearTimeout(timer);
  copied = value;
  timer = setTimeout(clearClipboard, CLEAR_AFTER_MS);
}
