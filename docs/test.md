# Test: D8 rate limit

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck` Expected: no errors.
- [x] **2.** `npm run test:e2e` Expected: all pass, including the message on sign up and resend.
- [x] **3.** `npm run db:migrate` Expected: the `rate_limits` table exists.
- [x] **4.** Live database: go past each limit, send many requests at once, and let a window end. Expected: 429 after
  the limit, exactly the limit allowed when sent together, allowed again in a new window, no plain email or IP in the
  table. Test rows deleted.
