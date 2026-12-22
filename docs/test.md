# Test: F4 Reset tests

Run commands from the repo root.

- [x] **1.** `npx playwright test reset-confirm reset-page` with each safeguard disabled in
  `src/lib/auth/password-reset.ts`. Expected: failures every time.
- [x] **2.** With the code restored: `npm test`, `npm run test:e2e`, lint, typecheck, build. Expected: all pass.
- [x] **3.** Live database after the run: no `e2e-` user left.
