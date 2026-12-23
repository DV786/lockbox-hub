# TODO: Current step

## Phase H review fixes

### Goal

Fix the four findings from the Phase H review.

### Inputs

The review of `develop...phase-h-settings`.

### Skills used

- `code-reviewer`: the review that found them.

### Exact actions

- [x] `src/app/error.tsx`, for errors in the signed-in layout.
- [x] Phone menu: give focus back on Escape, close on any page change.
- [x] An activity ping or log in that overlaps a save uses the new timeout.
- [x] Settings saves the theme and timeout together.

### Acceptance criteria

- The menu and overlap tests fail before the fix and pass after it.

### Result report

Both did. 271 unit tests, lint and typecheck pass. The full end-to-end run (one worker) passed 85 of 86; the failure
was `a live session opens the vault until it expires`, which did not wait for the list to load before expiring the
session. It now does, and `route-protection` passed 20 of 20 (5 repeats). The error screen was checked by making the
layout throw once. An activity ping now takes a transaction, so a few more database round trips.

**Next:** commit when asked, then open the Phase H pull request.
