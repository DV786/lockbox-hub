# Test: D5 login page

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck` Expected: no errors.
- [x] **2.** `npm run test:e2e` Expected: all pass. The login tests cover success, wrong password, unverified email,
  rate limit, server error, and that nothing is kept in browser storage.
- [x] **3.** Live database: sign up in the browser, log in before verifying, verify, log in again, then a wrong
  password. Expected: unverified banner, `/vault`, then the generic error. Test user deleted.
