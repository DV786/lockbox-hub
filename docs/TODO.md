# TODO: Current step

## D5. Login page

### Goal

`/login` derives the keys in the browser, logs in through the D4 API, keeps the vault key in memory only and opens
`/vault`.

### Inputs

- `UI_DESIGN.md` 3.3, 4.3, 5, 8; `DESIGN.md` 4.3.
- Decision: a placeholder `/vault` page ("Your logins") until E2.

### Skills used

- `nextjs-best-practices`: server page with client form, client navigation so module memory survives, `(vault)` group.
- `senior-fullstack`: the page, the two login requests and the key helpers have to agree.
- `code-reviewer`: security-sensitive step.

### Exact actions

- [x] In-memory vault key store and browser login function.
- [x] Login page and form; placeholder vault page.
- [x] End-to-end tests; a real sign up and log in on the dev database.

### Acceptance criteria

- The master password is never sent. The vault key is not written to any browser storage.
- Wrong credentials show "Email or master password is incorrect."; the unverified banner offers Resend.
- Copy and states match `UI_DESIGN.md` 4.3.

### Not in this step

Logout (D6), session expired banner (D7), rate limit itself (D8), route protection (D9), vault list (E2).

### Result report

All of docs/test.md passed: 94 unit and 20 end-to-end tests, lint, typecheck, and a real sign up and log in on the dev
database (test user deleted).

`code-reviewer` self-check: no defect found. Open: `/vault` is not protected yet (D9), a reload loses the vault key
without sending the user to log in (E2), and "Forgot master password?" leads to a 404 (F).

**Next:** commit when asked, then D6 (logout).
