# Test: G1. Audit writer helper

Run commands from the repo root.

- [x] **1.** `npm test -- audit-log` Expected: all pass.
- [x] **2.** `npm test`, `npm run lint`, `npm run typecheck` Expected: no errors.
- [x] **3.** One event written to the live database and deleted again. Expected: it is stored as sent.
