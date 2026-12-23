# TODO: Current step

## J2. End-to-end test: wrong password shows generic error

### Goal

A wrong password, and an email with no account, show the same message and get the same reply, with nothing faked.

### Inputs

`TASKS.md` J2, `UI_DESIGN.md` 4.3, `DESIGN.md` 4.

### Skills used

None.

### Exact actions

- [x] Add the test to `tests/e2e/full-flow.spec.ts`, sharing the sign up steps.
- [x] Watch it in a visible browser.

### Acceptance criteria

- "Email or master password is incorrect." and a 401 for both; no cookie, no session.

### Result report

The test passes: a wrong password, on an unverified and then a verified account, and an unknown email all show the
generic message and get the same 401, with no cookie or session. No app code changed.

271 unit tests, lint, typecheck and 101 end-to-end tests pass. The full run was in visible Edge with the scrollbar
hidden, not in the hidden Chromium that `npm run test:e2e` uses.

**Next:** commit when asked, then J3.
