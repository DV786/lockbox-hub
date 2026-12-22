# TODO: Current step

## D7. Session cookie settings and timeout

### Goal

A session ends after the user's idle timeout (1 hour or 1 day). The browser then clears the vault key and shows the
log in page with "You were logged out for your safety. Log in again."

### Inputs

- `DESIGN.md` 4.5; `UI_DESIGN.md` 4.3 and 6.3. Cookie flags were set in D4.
- Decision: clicks, typing and touches count as activity; the browser tells the server at most once a minute.

### Skills used

- `nextjs-best-practices`: route handler, `searchParams` for the banner.
- `senior-architect`: the server decides when a session is over, so two open tabs cannot end each other early.
- `code-reviewer`: security-sensitive step.

### Exact actions

- [x] Session check and refresh; `GET` and `POST /api/auth/session`.
- [x] `SessionWatcher` in the app shell; info banner on the login page.
- [x] Unit, end-to-end and live database checks; record it in `DESIGN.md`.

### Acceptance criteria

- Activity moves the expiry to now plus the user's timeout, and the cookie with it. A check without activity does not.
- An expired session cannot be revived.
- On expiry the vault key is cleared and the banner shown. A deliberate logout does not show it.

### Not in this step

Route protection (D9), choosing the timeout (H1).

### Result report

All of docs/test.md passed: 106 unit and 25 end-to-end tests, lint, typecheck, and live checks on the dev database
(test user deleted).

`code-reviewer` self-check: no defect found. Limits: a change of timeout applies from the next activity; expired session
rows stay in the table; reading a page without clicking or typing does not count as activity.

**Next:** commit when asked, then D8 (rate limit).
