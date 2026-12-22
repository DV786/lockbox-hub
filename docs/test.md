# Test: D7 session timeout

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck` Expected: no errors.
- [x] **2.** `npm run test:e2e` Expected: all pass, including expiry with a fake clock and a second active tab.
- [x] **3.** Live database: log in, refresh with a 1 day and a 1 hour setting, then expire the row. Expected: expiry
  24 hours and 1 hour ahead, then 401 and the login page with the banner. Test user deleted.
