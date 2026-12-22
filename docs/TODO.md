# TODO: Current step

## Phase E review fixes

### Goal

Fix the three findings of the Phase E code review.

### Skills used

- `code-reviewer`: found them.

### Exact actions

- [x] One `leaveExpired` clears the clipboard before the timeout redirect, used by every place that redirects.
- [x] A login opened without the vault key (after a failed log out) leads to the log in page.
- [x] A website address must start with `http://` or `https://`.

### Acceptance criteria

- Each finding has a test that failed before the fix and passes now.

### Result report

All of docs/test.md passed: 181 unit tests, 60 end-to-end tests (three runs), lint, typecheck, build, no test user
left.

**Next:** commit when asked, then the Phase E pull request into `develop`.
