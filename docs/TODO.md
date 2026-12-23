# TODO: Current step

## H1. Session timeout setting

### Goal

The user chooses whether an idle session ends after 1 hour or 1 day.

### Inputs

`UI_DESIGN.md` 3.1 and 4.10; `DESIGN.md` 4.5.

### Skills used

- `senior-fullstack` was not needed: one route and one form, following existing patterns.

### Exact actions

- [x] `PUT /api/settings` and `/settings` with the Session section (Appearance comes with H2).
- [x] Saving cuts other sessions to the new timeout (user's choice); open tabs recheck every 5 minutes.
- [x] Settings link, and the phone menu from the design.
- [x] Unit and end-to-end tests; `DESIGN.md`, `UI_DESIGN.md`.

### Acceptance criteria

- The saved value shows on reload; Save is disabled until it changes.
- Shorter: every session ends within the hour. Longer: no other session is lengthened.
- At 320px the links are in the menu and nothing overflows.

### Result report

211 unit tests, lint, typecheck and the full end-to-end suite (82 tests, one worker) pass. The page and the phone
menu were looked at at 1280px and 320px. The page uses the signed-in group's loading spinner; its error state was not
exercised.

**Next:** commit when asked, then H2, the theme.
