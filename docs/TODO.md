# TODO: Current step

## J4. End-to-end test: session timeout logs the user out

### Goal

An open, untouched tab leaves for the log in page once its session is over, against the real server.

### Inputs

`TASKS.md` J4, `UI_DESIGN.md` 4.3 and 6.3, `DESIGN.md` 4.5. An hour cannot be waited out, so the test ends the
session in the database and moves the browser's clock.

### Skills used

None.

### Exact actions

- [x] Add the test to `tests/e2e/full-flow.spec.ts`.
- [x] Watch it in a visible browser.

### Acceptance criteria

- The 1 hour setting is applied; after it, the expired banner shows, no cookie is left and the API answers 401.

### Result report

The test passes: after choosing 1 hour and letting it pass, an untouched tab opens the log in page with the expired
banner, no cookie is left, the API answers 401 and the vault page leads to log in. No app code changed.

271 unit tests, lint, typecheck and 103 end-to-end tests pass, the full run in visible Edge. The hour itself is
simulated, not waited out.

**Next:** commit when asked, then J5.
