# TODO: Current step

## J1. End-to-end test: sign up, verify, log in, add login, copy, log out

### Goal

One test walks the whole path against the real server and database, with nothing faked.

### Inputs

`TASKS.md` J1, `UI_DESIGN.md` 4.1 to 4.9. The test server sends no email, so the test adds its own verification
token and opens that link.

### Skills used

None.

### Exact actions

- [x] Add `tests/e2e/full-flow.spec.ts`.
- [x] Watch it in a visible browser.

### Acceptance criteria

- The path passes with real API routes, and the user it creates is deleted afterwards.

### Result report

The test passes: sign up, verify, log in, save a login, copy its password and log out against the real routes and
database. It was watched in a visible Edge window, as Playwright's own visible Chromium is blocked by a Windows
policy on this machine. No app code changed.

271 unit tests, lint, typecheck and 100 end-to-end tests pass. In visible Edge, two layout tests differ by the width
of the scrollbar and pass with it hidden. Not covered: a real email being sent and its link opened.

**Next:** commit when asked, then J2.
