# TODO: Current step

## J5. Confirm no plain-text passwords in database rows or server logs

### Goal

No master password, saved password or login detail appears in any table, in the server's output or in any request.

### Inputs

`TASKS.md` J5, `DESIGN.md` 4, `CLAUDE.md` (never log passwords, keys or request bodies).

### Skills used

None.

### Exact actions

- [x] Check every log call in `src`.
- [x] Add `tests/e2e/no-plaintext.spec.ts`.
- [x] Watch it in a visible browser.

### Acceptance criteria

- Unique marker secrets are not found as text, hex or base64 in the database, the log or the requests.

### Result report

No plain-text secret was found. The check used unique master passwords (right, wrong and new), a saved password
before and after editing, and the login's name and username, through sign up, log in, save, view, edit, log out and
reset. Every table, the server's output and every browser request were searched. Every log call in `src` prints a
fixed message, except the development-only one that prints an email's link when Gmail is not set up.

271 unit tests, lint, typecheck and 104 end-to-end tests pass, the full run in visible Edge. After that run, the new
test's cleanup was moved so it also runs after a timeout; its file then passed again.

Not covered: Vercel's and Neon's own logs, which only exist after deployment.

**Next:** commit when asked, then the Phase J review.
