# Test: E5 View item page

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` Expected: no errors.
- [x] **2.** `npm run test:e2e` Expected: all pass, including: details with Show and Hide, switching logins, phone
  layout with "Back to vault", unknown and other users' ids, and unsaved form input when a row is clicked.
- [x] **3.** Live database after the run: no `e2e-` user left.
- [x] **4.** By eye: two panes on a wide window, one on a 320px window.
