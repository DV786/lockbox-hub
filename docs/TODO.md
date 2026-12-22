# TODO: Current step

## E7. Delete item

### Goal

A login can be deleted from its details page after confirming.

### Inputs

- `TASKS.md` E7; `UI_DESIGN.md` 4.7 and 6.1; `DESIGN.md` 3 (items are hard-deleted).
- Decisions: toast "Login deleted."; a damaged item can also be deleted, with "This item will be deleted. This cannot
  be undone."

### Skills used

- `senior-fullstack`: browser, API and database together.
- `nodejs-backend-patterns`: ideas only (ownership in the delete, fixed error messages).

### Exact actions

- [x] `UI_DESIGN.md`: the two texts.
- [x] `DELETE /api/vault/items/[id]`, `DeleteLogin` button and dialog.
- [x] Unit and end-to-end tests.

### Acceptance criteria

- "Delete this login?" with focus on Cancel; Cancel and Escape change nothing.
- Deleting removes the row, returns to the list and shows the toast. A failure says so and keeps the login.
- Another user's item cannot be deleted (404).

### Result report

All of docs/test.md passed: 178 unit tests, 55 end-to-end tests (three runs), lint, typecheck, build, dialog checked by
screenshot, no test user left.

**Next:** commit when asked, then E8 (copy buttons).
