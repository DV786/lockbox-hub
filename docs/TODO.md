# TODO: Current step

## G2. Write login success and failure events

### Goal

Every log in that is checked leaves an audit event.

### Inputs

`DESIGN.md` 4.3; `logEvent` from G1.

### Skills used

None: a change to one route, following the reset route's `after` pattern.

### Exact actions

- [x] `authenticate` also returns the user id, for failed tries.
- [x] The log in route records success and failure after the reply.
- [x] Unit tests and `DESIGN.md`.

### Acceptance criteria

- Right password: `login_success`. Wrong password or unverified email: `login_failure` with the user.
- Unknown email: `login_failure` with no user; same reply as a wrong password.
- Blocked by the rate limit, or bad input: no event (user's choice for the limit).

### Result report

192 unit tests, lint and typecheck pass. On port 5000, eleven tries with a test user gave the expected nine events
(one with no user), none for bad input or the blocked try; the test rows were deleted. The end-to-end suite was not
run: it fakes the log in API and no screen changed.

**Next:** G3, record password viewed and copied.
