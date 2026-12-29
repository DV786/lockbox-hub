// Browser only: tells the other tabs that this browser's session ended or was replaced, so they lock at once.
import "client-only";

let channel: BroadcastChannel | undefined;
// One object for both directions: a channel does not hear its own messages.
const open = () => (channel ??= new BroadcastChannel("lockbox-session"));

export const announceSessionEnd = () => open().postMessage("ended");

export function onSessionEnded(listener: () => void) {
  open().addEventListener("message", listener);
  return () => open().removeEventListener("message", listener);
}
