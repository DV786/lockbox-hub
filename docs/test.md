# Test: E7 Delete item

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` Expected: no errors.
- [x] **2.** `npm run test:e2e` Expected: all pass, including: cancel, delete, a damaged item, a failed delete, and no
  delete of another user's item.
- [x] **3.** Live database after the run: no `e2e-` user left.
