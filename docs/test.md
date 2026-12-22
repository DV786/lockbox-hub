# Test: D3 email verification

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test` Expected: all pass, including the token, email, verify and resend tests.
- [x] **2.** `npm run lint`, `npm run typecheck`, `npm run test:e2e` Expected: no errors, all pass.
- [x] **3.** Live database: verify a fresh token twice, then an expired one. Expected: 200 and the user is verified,
  then 400, then 400 with the user still unverified. Test rows deleted.
- [x] **4.** Live database: resend for an unknown, a verified and an unverified address. Expected: the same 200 reply,
  and a new token row only for the unverified one.
- [x] **5.** With `npm run dev`, sign up and open the link printed in that terminal. Expected: "Your email is
  verified. Log in to continue."
