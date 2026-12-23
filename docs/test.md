# Test: J1. Full path end to end

Run commands from the repo root.

- [x] **1.** `npx playwright test full-flow --headed` Expected: a browser signs up, verifies, logs in, saves a login,
  copies its password and logs out.
- [x] **2.** `npm test`, `npm run lint`, `npm run typecheck` Expected: no errors.
- [x] **3.** `npm run test:e2e` Expected: all pass.
