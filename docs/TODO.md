# TODO: Current step

## E6. Edit item

### Goal

A login can be changed with the same form that adds one.

### Inputs

- `TASKS.md` E6; `UI_DESIGN.md` 4.7, 4.8 and 6.2; `DESIGN.md` 4.4.

### Skills used

- `nextjs-best-practices`: nested route for the edit form.
- `senior-fullstack`: browser, API and database together.
- `nodejs-backend-patterns`: ideas only (ownership in the update, fixed error messages).

### Exact actions

- [x] `PUT /api/vault/items/[id]`.
- [x] One `ItemForm` for add and edit; `/vault/[id]/edit`; "Edit" button on the details.
- [x] Unit and end-to-end tests.

### Acceptance criteria

- The form is filled in; "Save changes" re-encrypts with a new IV and returns to the details with "Login saved."
- Another user's item or an unknown id cannot be changed (404).
- "Discard changes?" only when something differs from what was saved.

### Out of this step

Delete (E7), copy buttons (E8).

### Result report

All of docs/test.md passed: 176 unit tests, 52 end-to-end tests (three runs), lint, typecheck, build, no test user
left.

Also fixed a bug from E5: on an expired session the vault list could start before the page redirected, showing "Log in
again to open your vault" instead of the timeout notice. The vault layout now checks the session too. No data was
exposed, because the API checks the session itself.

The end-to-end run now takes about 100 seconds; it was about 45 before E6, and the cause was not found.

**Next:** commit when asked, then E7 (delete).
