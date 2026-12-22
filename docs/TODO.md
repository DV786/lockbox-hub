# TODO: Current step

## E2. Vault list page

### Goal

`/vault` shows the user's logins (name and website), decrypted in the browser.

### Inputs

- `TASKS.md` E2; `UI_DESIGN.md` 4.3, 4.6 and 5; `DESIGN.md` 4.4 and 4.5.
- Decision: without the vault key (reload, new tab) the session ends and the log in page says
  "Log in again to open your vault."

### Skills used

- `nextjs-best-practices`: Server Component page (session check) around a client list (decryption).
- `senior-fullstack`: browser, API and database together.

### Exact actions

- [x] `UI_DESIGN.md` and `DESIGN.md`: reload behaviour.
- [x] `src/lib/vault/open-items.ts`; list, `VaultListItem`, `EmptyState`, `Skeleton`.
- [x] Log in notice; unit and end-to-end tests.

### Acceptance criteria

- Loading, empty, error with Retry, and "Could not open this item" states as in `UI_DESIGN.md`.
- Passwords and usernames are not kept or shown by the list.
- Without the vault key: log in page with the notice, and the session is gone.

### Out of this step

Item page and two-pane detail (E5), add login (E3), floating add button and phone layout (I). The "Add login"
and row links point to pages that do not exist yet.

### Result report

All of docs/test.md passed: 140 unit tests, 35 end-to-end tests (three runs in a row), lint, typecheck, build, both
widths checked by screenshot, no test user left. The browser tests now reach the vault through the log in page.

**Next:** commit when asked, then E3 (add login).
