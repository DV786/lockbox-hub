# Test: D9 route protection

Tick a box when the result matches "Expected". Run commands from the repo root. `npm run test:e2e` writes test users to
the database in `.env.local` and deletes them.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck` Expected: no errors.
- [x] **2.** `npm run test:e2e` Expected: all pass, including no cookie, unknown cookie, expired and valid sessions.
- [x] **3.** Live database after the run. Expected: no `e2e-` user left.
