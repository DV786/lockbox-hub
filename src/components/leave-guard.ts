// Lets a form with unsaved changes ask before the top bar leaves the page (docs/UI_DESIGN.md 4.8).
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
