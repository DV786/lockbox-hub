# TODO: Current step

## F5. A reset verifies the email

### Goal

The owner of an address can take it back from someone else who signed up with it.

### Inputs

- `TASKS.md` F5; `DESIGN.md` 4.6.

### Skills used

None: one field in the reset transaction.

### Exact actions

- [x] `confirmReset` marks the email verified; `DESIGN.md` says so.
- [x] End-to-end test with an unverified account.

### Acceptance criteria

- After a reset an unverified account can log in.
- An already verified account keeps its original verification time.

### Result report

Done. 188 unit tests, lint, typecheck and build pass. The full end-to-end suite passed once with this change (exit code
0); later runs were cut short by the machine crashing (Windows memory errors), so it was not repeated. Test users that
the crashes left behind were deleted. Reset tests that wait on key derivation and the database now allow 25 seconds.

**Next:** commit when asked, then the Phase F review and pull request.
