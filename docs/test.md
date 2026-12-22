# Test: D1 sign up API

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test` Expected: all pass, including the sign up validation, hash and route tests.
- [x] **2.** `npm run lint` and `npm run typecheck` Expected: no errors.
- [x] **3.** `npm run build` Expected: passes and lists `/api/auth/signup`.
- [x] **4.** With the dev server running, send a valid request for a new `@example.com` address. Expected: 201, one row,
  `auth_hash` starts with `$argon2id$`, the auth key is not in the row.
- [x] **5.** Send it again with the email in capitals. Expected: 409 `account_unavailable`, row unchanged.
- [x] **6.** Send an invalid body, then a `text/plain` request. Expected: 400 both times.
- [x] **7.** Delete the test row. Expected: no row left for that email.
