# TODO: Current step

## G4. Activity page

### Goal

A signed-in user can see their own security events.

### Inputs

`UI_DESIGN.md` 3.1 and 4.11; `audit_logs`.

### Skills used

- `nextjs-best-practices`: Server Component for the page, with its own `loading.tsx` and `error.tsx`.

### Exact actions

- [x] `/activity`: latest 100 events (user's choice), table from 640px and cards on a phone.
- [x] Activity link in the top bar.
- [x] Unit and end-to-end tests; `DESIGN.md`.

### Acceptance criteria

- Only the user's own events, newest first, with the event, local time, browser and IP.
- Empty, loading and error states; no overflow at 320px.
- Opening the page does not lock the vault.

### Result report

207 unit tests, lint and typecheck pass; the four `activity` end-to-end tests pass against port 5000, and the page
was looked at at 1280px and 320px. The loading and error states were not exercised. The full suite was not run.

On a phone the Activity link sits in the top bar; the menu in `UI_DESIGN.md` 3.1 comes with I1.

**Next:** commit when asked, then review Phase G and run the full suite before its pull request.
