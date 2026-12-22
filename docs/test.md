# Test: F3 Reset confirm API

Run commands from the repo root.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` Expected: no errors.
- [x] **2.** `npm run test:e2e` Expected: all pass, including: a real reset in the browser and log in with the new
  password, an empty vault, ended sessions, and dead links changing nothing.
- [x] **3.** Live database after the run: no `e2e-` user left.
