# TODO: Current step

## G1. Audit writer helper

### Goal

One server function that saves an audit event, for G2 and G3 to call.

### Inputs

`DESIGN.md` `audit_logs` table (already migrated) and login flow; `PRD.md` 4.4.

### Skills used

None: a small helper that follows the existing database code.

### Exact actions

- [x] `src/lib/audit/log.ts`: `logEvent` stores the event with the IP and browser.
- [x] Unit tests; note the failure behaviour in `DESIGN.md`.

### Acceptance criteria

- A saved event has the user, type, item, IP and browser, and nothing else from the request.
- A failed save does not fail the action, and the server logs a fixed message only (user's choice).

### Result report

`logEvent` is written; nothing calls it yet. 192 unit tests, lint and typecheck pass, and one real event was stored and
deleted again. `requestDevice` in `session.ts` now gives both sessions and events the IP and browser.

**Next:** G2, record log in success and failure.
