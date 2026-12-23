# Test: F5 A reset verifies the email

Run commands from the repo root.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` Expected: no errors.
- [x] **2.** `npm run test:e2e` Expected: all pass, including: an unverified account logs in after its reset, and a
  verified one keeps its date.
- [x] **3.** Live database after the run: no `e2e-` user left.
