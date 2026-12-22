# TODO: Current step

## D10. Send email through Gmail

### Goal

Verification email goes out through a Gmail account with an app password, so it reaches anyone without a domain.

### Inputs

- `TASKS.md` D10; `DESIGN.md` 1; `UI_DESIGN.md` 4.2 (email text, unchanged).
- Decision: Gmail replaces Resend.

### Skills used

- `nodejs-backend-patterns`: ideas only (timeouts on the outside call, fixed log messages).
- `senior-architect`: stack change in `DESIGN.md`.

### Exact actions

- [x] Add `nodemailer`; rewrite `src/lib/email/send.ts`.
- [x] Settings `GMAIL_USER` and `GMAIL_APP_PASSWORD` in `.env.example`, `README.md`, `CLAUDE.md`; `DESIGN.md`.
- [x] Unit tests; then a real send.

### Acceptance criteria

- With both settings, mail is sent over an encrypted connection to Gmail.
- Without them, development prints the message and production fails without printing it.
- The app password is never logged.

### Result report

Tests 1 and 2 in docs/test.md pass: 122 unit and 30 end-to-end tests, lint, typecheck, build, no known
vulnerabilities in runtime packages.

Test 3 passed: a real verification email sent through Gmail arrived, and its link verified the account (checked in the
database; test account deleted). Gmail limits how much an account may send per day, which suits a personal app only.

**Next:** Phase D review and pull request.
