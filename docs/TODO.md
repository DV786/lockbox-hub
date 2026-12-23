# TODO: Current step

## Phase G review fix

### Goal

A session that ended elsewhere leaves no vault key or copied password behind.

### Skills used

- `code-reviewer`: found it.

### Exact actions

- [x] The log in page clears the vault key and the copied password when it opens.
- [x] End-to-end test; `DESIGN.md`.

### Acceptance criteria

- The test failed before the fix (Back opened the vault) and passes now (`/login?locked=1`).

### Result report

207 unit tests, lint and typecheck pass; the 16 activity, log in and copy end-to-end tests pass against port 5000.
The full suite passed (78 tests) on `66208d0`, before this fix, and was not run again.

Known limit, left for v1: the Activity page shows 100 events and view reports have no limit, so someone using the
account can push older events, such as their own log in, off the page. The events stay in the database.

**Next:** commit when asked, then the Phase G pull request into `develop`.
