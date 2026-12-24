// Lets a form with unsaved changes ask before the page is left (docs/V1/UI_DESIGN.md 4.8).
import type { MouseEvent } from "react";

type Guard = (proceed: () => void) => void;

let guard: Guard | null = null;

export const setLeaveGuard = (next: Guard | null) => {
  guard = next;
};

// True when a form took over: it calls proceed itself if the user chooses to discard.
export function askToLeave(proceed: () => void) {
  guard?.(proceed);
  return guard !== null;
}

// For a link: holds the navigation back while a form asks.
export const guardedClick = (router: { push: (href: string) => void }, href: string) => (event: MouseEvent) => {
  if (askToLeave(() => router.push(href))) event.preventDefault();
};
