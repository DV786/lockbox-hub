# Test: D6 logout

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck` Expected: no errors.
- [x] **2.** `npm run test:e2e` Expected: all pass, including logout success and failure.
- [x] **3.** Live database: sign up, verify, log in, click Log out. Expected: `/login`, no session row, no cookie.
  Test user deleted.
