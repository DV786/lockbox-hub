# Test: E3 Add login

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` Expected: no errors.
- [x] **2.** `npm run test:e2e` Expected: all pass, including: add a login and see it listed, no plain text in the
  request, field errors, "Discard changes?" on each way of leaving, and no session needed gives 401.
- [x] **3.** Live database after the run: no `e2e-` user left.
- [x] **4.** By eye: form and dialog in the dark theme.
