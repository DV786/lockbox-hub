# Test: D10 Gmail sending

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` Expected: no errors.
- [x] **2.** `npm run test:e2e` Expected: all pass.
- [ ] **3.** By you: set `GMAIL_USER` and `GMAIL_APP_PASSWORD` in `.env.local`, restart `npm run dev`, sign up with an
  address you can read. Expected: the email arrives and its link verifies the account.
