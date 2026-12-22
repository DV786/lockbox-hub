# Test: Phase E review fixes

Run commands from the repo root.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` Expected: no errors.
- [x] **2.** `npm run test:e2e` Expected: all pass, including: the clipboard is cleared when an ended session is found,
  and a failed log out followed by opening a login ends on the log in page.
- [x] **3.** Live database after the run: no `e2e-` user left.
