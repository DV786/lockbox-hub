# TODO: Current step

## E5. View item page

### Goal

A row in the list opens the login's details: beside the list on wide screens, full screen on a phone.

### Inputs

- `TASKS.md` E5; `UI_DESIGN.md` 4.6, 4.7 and 5.
- Decision: with nothing selected, the right pane says "Select a login to see its details."

### Skills used

- `nextjs-best-practices`: a nested layout keeps the list while the right pane changes.
- `senior-fullstack`: browser, API and database together.

### Exact actions

- [x] `UI_DESIGN.md`: the hint. `GET /api/vault/items/[id]`.
- [x] Two-pane layout, `ItemDetail`, `/vault/[id]`.
- [x] Unit and end-to-end tests.

### Acceptance criteria

- Name, website (opens in a new tab), username, and a masked password with Show and Hide.
- Another user's item, or an unknown id, gives 404.
- Picking another login never carries over a shown password. Unsaved form input is still protected.

### Out of this step

Edit (E6), Delete (E7), copy buttons (E8), and logging "password viewed" (G3).

### Result report

All of docs/test.md passed: 173 unit tests, 49 end-to-end tests (three runs), lint, typecheck, build, both layouts
checked by screenshot, no test user left.

Showing a password is not logged yet (G3). "Back to vault" is a link at the top, on narrow screens only.

**Next:** commit when asked, then E6 (edit).
