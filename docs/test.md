# Test: D4 login API

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test` Expected: all pass, including the login and session tests.
- [x] **2.** `npm run lint`, `npm run typecheck`, `npm run build` Expected: no errors.
- [x] **3.** Live database: ask for params for a known and an unknown email, twice. Expected: same fields, each salt
  stable, the known one matches sign up.
- [x] **4.** Live database: log in with a wrong key, an unknown email, then before and after verification. Expected:
  401, 401, 403, 200. Only the 200 creates a session and sets the cookie.
- [x] **5.** Live database: the session row. Expected: a 64 character hash that is not the cookie value, expiry in
  24 hours. Test rows deleted.
