# Test: E1 Vault list API

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` Expected: no errors.
- [x] **2.** `npm run test:e2e` Expected: all pass, including: no cookie 401, unknown cookie 401, expired 401, and two
  users who each see only their own items. It writes test users to the `.env.local` database and deletes them.
- [x] **3.** Live database after the run: no `e2e-` user left.
