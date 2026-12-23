# Test: Phase F review fix

Run commands from the repo root.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck` Expected: no errors.
- [x] **2.** `npx playwright test reset-confirm --workers=1` (builds first) Expected: 5 pass.
- [x] **3.** Live database after the run: no `e2e-` user left.
- [x] **4.** `npm run test:e2e`, once the machine is stable. Expected: all pass.
