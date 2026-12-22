# Test: F2 Reset page

Run commands from the repo root.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` Expected: no errors.
- [x] **2.** `npm run test:e2e` Expected: all pass, including: live, used, expired and unknown links, mismatched
  passwords, no master password in the request, and the notice after a reset.
- [x] **3.** Live database after the run: no `e2e-` user left.
- [x] **4.** By eye: the page at 320px.
