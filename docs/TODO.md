# TODO: Current step

## F3. Reset confirm API

### Goal

A live link sets the new master password, deletes the vault and ends every session.

### Inputs

- `TASKS.md` F3; `DESIGN.md` 4.6 and 4.7.
- Decisions: 20 confirms per IP in 1 hour; a completed reset clears the log in limit for that email.

### Skills used

- `senior-fullstack`: the whole reset, browser to database.
- `nodejs-backend-patterns`: ideas only (one transaction, fixed error messages).

### Exact actions

- [x] `confirmReset` and `POST /api/auth/reset/confirm`.
- [x] `DESIGN.md`: the limit and the log in count.
- [x] Unit and end-to-end tests.

### Acceptance criteria

- One transaction: link marked used, keys replaced, vault items and sessions deleted.
- A used, expired or unknown link changes nothing and answers 400 `invalid_token`.
- After a reset the new master password logs in and the vault is empty.

### Out of this step

Marking the email verified (F5).

### Result report

All of docs/test.md passed: 188 unit tests, 70 end-to-end tests (three runs), lint, typecheck, build, no test user
left. The tests also cover what F4 lists.

An unverified account can reset but still cannot log in until F5.

**Next:** commit when asked, then F4.
