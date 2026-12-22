# TODO: Current step

## D6. Logout

### Goal

A Log out button in the top bar ends the session on the server, clears the vault key from memory and opens `/login`.

### Inputs

- `UI_DESIGN.md` 3.1; `DESIGN.md` 4.5.

### Skills used

- `nextjs-best-practices`: `(vault)` layout for the shared shell, route handler for logout.
- `senior-fullstack`: button, API and key store have to agree.
- `code-reviewer`: security-sensitive step.

### Exact actions

- [x] `POST /api/auth/logout`, deleting the session and the cookie.
- [x] `clearVaultKey`, `AppShell` and `TopBar` (app name and Log out; the other items come with their steps).
- [x] Unit and end-to-end tests; live check on the dev database.

### Acceptance criteria

- The session row is deleted and the cookie removed.
- The vault key is cleared even if the request fails.
- If the request fails the user is told and can try again, not shown as logged out.

### Not in this step

Timeout (D7), route protection (D9), theme toggle (H2), Activity (G4), Settings (H1).

### Result report

All of docs/test.md passed: 100 unit and 22 end-to-end tests, lint, typecheck, and a real log in and log out on the dev
database (test user deleted).

`code-reviewer` self-check: no defect found. Open: `/vault` still opens after logout if typed in (D9).

**Next:** commit when asked, then D7 (session cookie settings and timeout).
