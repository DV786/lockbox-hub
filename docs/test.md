# Test: K4. Smoke test on the live URL

- [x] **1.** Open `/`, `/login`, `/signup`. Expected: 200. `/vault` without a session: redirect to `/login`. `/api/vault/items`: 401.
- [x] **2.** Response headers of `/login`. Expected: nonce CSP without `unsafe-inline` or `unsafe-eval`, HSTS, `X-Frame-Options: DENY`, `nosniff`, `no-referrer`.
- [x] **3.** Sign up with a real email address. Expected: the verification email arrives and its link opens the live site.
- [x] **4.** Log in, add a login, copy its password, log out. Expected: each works; `/vault` asks to log in again.
- [x] **5.** The stored item. Expected: ciphertext only.
- [x] **6.** Vercel runtime logs. Expected: no passwords or request bodies.
