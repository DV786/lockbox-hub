# Test: E2 Vault list page

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` Expected: no errors.
- [x] **2.** `npm run test:e2e` Expected: all pass, including: names sorted and decrypted, a damaged item,
  empty vault, failed load with Retry, and reload leading to log in with the session removed.
- [x] **3.** Live database after the run: no `e2e-` user left.
- [x] **4.** By eye: the list in the dark theme on a wide and a 320px window.
