# TODO: Current step

## D3. Email verification

### Goal

Sign up sends a verification email. The link verifies the address once, within 24 hours. A Resend button sends a new
link and answers the same for any email.

### Inputs

- `DESIGN.md` 2, 3 (`email_verification_tokens`); `PRD.md` (required, 24 hours, single use); `UI_DESIGN.md` 4.1, 4.2.
- Decisions: Resend, API key added later; without a key the development server prints the link. Email text agreed.
  Test rows may be created in the dev database and deleted.

### Skills used

- `nextjs-best-practices`: route handlers, `after()` for sending, dynamic `/verify/[token]` page.
- `nodejs-backend-patterns`: ideas only (one transaction to use a token, fixed log messages).
- `senior-fullstack`: the link, the page and the API have to agree.

### Exact actions

- [x] Copy in `UI_DESIGN.md`; `EMAIL_FROM` in `.env.example`.
- [x] Tokens, email sender, verification logic.
- [x] `verify` and `resend` routes; sign up sends the email.
- [x] Verify page and Resend button.
- [x] Unit, end-to-end and live database checks.

### Acceptance criteria

- Only the token hash is stored. A used or expired link does not verify.
- Resend gives the same reply for unknown, verified and unverified emails.
- A failed send does not fail sign up. Production never logs a link.

### Not in this step

Log in (D4, D5) and rate limit (D8, which must include resend).

### Result report

Tests 1 to 4 in docs/test.md pass: 87 unit and 15 end-to-end tests, lint, typecheck, build, and live checks on the dev
database (test rows deleted). `code-reviewer` self-check: no defect found. Open: resend has no rate limit until D8.

Test 5 passed on the dev server (port 5000): sign up, the printed link verified the address, and opening it again said
it is no longer valid. No real email has been sent yet (no API key).

**Next:** commit when asked, then D4 (login API).
