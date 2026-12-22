# TODO: Current step

## E3. Add login

### Goal

A signed-in user saves a login (name, website, username, password), encrypted in the browser.

### Inputs

- `TASKS.md` E3; `UI_DESIGN.md` 4.8, 5, 6.2 and 7; `DESIGN.md` 4.4.
- Decision: "Discard changes?" on Cancel, the app name link and Log out; the browser's own warning on reload or
  close; the Back button does not ask.

### Skills used

- `nextjs-best-practices`: Server Component page around a client form.
- `senior-fullstack`: browser, API and database together.
- `nodejs-backend-patterns`: ideas only (validation, fixed error messages).

### Exact actions

- [x] `POST /api/vault/items` with server validation; shape in `DESIGN.md`.
- [x] `/vault/new` form, `ConfirmDialog`, `Toast`, leave guard.
- [x] Unit and end-to-end tests.

### Acceptance criteria

- The request holds only ciphertext and IV; the user id comes from the session.
- Save is disabled until name and password are filled and the website, if given, is an http(s) address.
- After saving: the list shows the login and the toast "Login saved."
- A session timeout is never held back by the unsaved-changes warning.

### Out of this step

Generate button (E4). The right-hand pane layout (E5).

### Result report

All of docs/test.md passed: 156 unit tests, 41 end-to-end tests, lint, typecheck, build, screenshots checked, no test
user left.

The end-to-end tests found one bug while building: closing the dialog did not give focus back. Fixed. The browser
'Back button leaves the form without asking, as decided. Nothing limits how many logins one account saves.

**Next:** commit when asked, then E4 (Generate button).
