# TODO: Current step

## D2. Sign up page

### Goal

`/signup` creates the keys in the browser, calls `POST /api/auth/signup` and shows "Check your email", with the
vault wipe warning always visible above the button.

### Inputs

- `UI_DESIGN.md` 2, 3.3, 4.1, 5 and 8; `wireframes/auth.html`; `DESIGN.md` 4.2.
- Decisions: the Resend button arrives in D3 with its API. Other failures show
  "Something went wrong. Check your connection and try again."

### Skills used

- `nextjs-best-practices`: `(auth)` route group, server page and client form, `loading.tsx` and `error.tsx`.
- `senior-fullstack`: the form sends exactly what the D1 API validates.

### Exact actions

- [x] Add the new copy to `UI_DESIGN.md`.
- [x] Shared components: `Button`, `TextField`, `PasswordField`, `Checkbox`, `Banner`.
- [x] Auth layout, sign up page and form, request builder.
- [x] Unit test for the request builder, end-to-end tests for the page.

### Acceptance criteria

- The master password never appears in the request, the URL or the console.
- The screen and copy match `UI_DESIGN.md` 4.1. It works by keyboard and at 320px wide.
- No CSP violations while Argon2id runs.

### Not in this step

Resend and verification email (D3), log in page (D5).

### Result report

All of docs/test.md passed: 77 unit tests, lint, typecheck, 12 end-to-end tests, and a look at the page in a browser.
The end-to-end tests fake the API, so the page has not yet written an account to the database.

`code-reviewer` self-check: no defect found. Known until later: no email is sent yet (D3), "Back to log in" leads to
a 404 (D5), and Argon2id runs on the main thread, so the page pauses briefly while creating an account.

**Next:** commit when asked, then D3 (email verification).
