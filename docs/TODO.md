# TODO: Current step

## G3. Write password viewed and password copied events

### Goal

Showing or copying a saved password leaves an audit event.

### Inputs

`DESIGN.md` 4.4, `UI_DESIGN.md` 4.7 and 4.8; `logEvent` from G1.

### Skills used

- `senior-fullstack` was not needed: one route and three buttons, following the vault routes.

### Exact actions

- [x] `POST /api/audit` for the two password events, own items only.
- [x] Item page: Show and Copy password report it. Edit form: showing the password reports a view (user's choice).
- [x] Unit and end-to-end tests; `DESIGN.md`, `UI_DESIGN.md`.

### Acceptance criteria

- Show and Copy password each save one event with the item id. Hide and Copy username save none.
- Log in events, another user's item and a request without a session are refused.
- A failed report does not stop the password being shown or copied.

### Result report

199 unit tests, lint and typecheck pass. The item and copy end-to-end tests (16) pass against port 5000 and check the
events in the database. Three copy tests first failed because the dev server took more than 5 seconds to load the
vault; all six copy tests passed with a longer wait. The full suite (production build) was not run.

**Next:** G4, the Activity page.
