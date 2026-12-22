# TODO: Current step

## D4. Login API

### Goal

The browser gets the salt and KDF settings for an email, sends the auth key, and gets a session cookie and the
wrapped vault key.

### Inputs

- `DESIGN.md` 3, 4.3, 4.5; `UI_DESIGN.md` 4.3 (unverified email is shown only after correct credentials).
- Decision: `SESSION_SECRET` added to `.env.local`.

### Skills used

- `nextjs-best-practices`: two route handlers, cookie set on the response.
- `nodejs-backend-patterns`: ideas only (validate, one generic failure, fixed log messages).
- `senior-architect`: unknown emails must look like known ones.
- `code-reviewer`: security-sensitive step.

### Exact actions

- [x] Validation, auth key check, login logic, session creation.
- [x] `login/params` and `login` routes.
- [x] Unit tests and live database checks; record the requests in `DESIGN.md`.

### Acceptance criteria

- Unknown emails get the same reply shape, with a salt that stays the same between requests.
- Wrong key and unknown email give the same 401. No session is created.
- An unverified account with the right key gets 403 and no session.
- Only the session token hash is stored. The cookie is HttpOnly, Secure and SameSite=Strict.

### Not in this step

Login page (D5), logout (D6), idle timeout refresh (D7), rate limit (D8), audit log (G2).

### Result report

All of docs/test.md passed: 94 unit tests, lint, typecheck, build and live checks on the dev database (test rows
deleted).

`code-reviewer` self-check: no defect found. Open: no rate limit (D8); the sign up 409 still reveals that an email has
an account; if the default KDF settings are raised later, unknown emails must not stand out from older accounts.
Session expiry is stored but nothing enforces it yet (D7, D9).

**Next:** commit when asked, then D5 (login page).
