# TODO: Current step

## J3. End-to-end test: reset wipes vault

### Goal

A password reset removes every saved login and session, with nothing faked.

### Inputs

`TASKS.md` J3, `UI_DESIGN.md` 4.4 and 4.5, `DESIGN.md` 4.6. The test server sends no email, so the test adds its
own reset token.

### Skills used

None.

### Exact actions

- [x] Add the test to `tests/e2e/full-flow.spec.ts`.
- [x] Watch it in a visible browser.

### Acceptance criteria

- No vault items or sessions left; the link works once; the old password fails and the new one opens an empty vault.

### Result report

The test passes: after a reset done in a second browser, no vault items or sessions are left, the link no longer
works, the first browser is logged out at its next request, the old password fails and the new one opens an empty
vault. No app code changed.

One older test, `reset-request.spec.ts`, failed because this machine's clock is a few milliseconds ahead of the
database's; its upper limit now allows for that.

271 unit tests, lint, typecheck and 102 end-to-end tests pass, the full run in visible Edge. A real email being sent
and opened is not covered.

**Next:** commit when asked, then J4.
