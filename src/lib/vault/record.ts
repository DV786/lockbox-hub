// Browser only: reports that a password was shown or copied. Only the item's id is sent.
export function recordPasswordEvent(eventType: "password_viewed" | "password_copied", itemId: string) {
  // Not waited for, and a failure is ignored: showing or copying must not depend on the log.
  void fetch("/api/audit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ eventType, itemId }),
    // Still sent if the page is left right away.
    keepalive: true,
  }).catch(() => {});
}
