# TODO: Current step

## Phase F review fix

### Goal

A log in that overlaps a password reset gets no session.

### Skills used

- `code-reviewer`: found it.

### Exact actions

- [x] `createSession` checks, under a share lock, that the password hash is still the one that was verified.
- [x] Unit and end-to-end tests; `DESIGN.md`.

### Acceptance criteria

- The end-to-end test failed before the fix (200) and passes now (401, no session).

### Result report

189 unit tests, lint and typecheck pass; the five reset end-to-end tests pass with one worker. The full end-to-end
suite was not run, because the machine has been crashing under load.

Not fixed: if the connection drops just after a reset, the page shows a general error and a retry says the link is no
longer valid, although the new password works.

**Next:** commit when asked, then the Phase F pull request into `develop`.
