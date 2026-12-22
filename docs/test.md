# Test: F1 Reset request and email

Run commands from the repo root.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` Expected: no errors.
- [x] **2.** `npm run test:e2e` Expected: all pass, including: the page's message, a token for a verified and an
  unverified account, only the newest token kept.
- [x] **3.** Live database after the run: no `e2e-` user left.
- [x] **4.** By hand: with `npm run dev`, ask for a reset of your own account. Expected: the email arrives.
