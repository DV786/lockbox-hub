# Test: E6 Edit item

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` Expected: no errors.
- [x] **2.** `npm run test:e2e` Expected: all pass, including: filled form, saved change in the list and details,
  Cancel with and without changes, and no change to another user's item.
- [x] **3.** Live database after the run: no `e2e-` user left.
