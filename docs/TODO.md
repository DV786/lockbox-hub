# TODO: Current step

## K4. Smoke test on the live URL

### Goal

The deployed app works end to end: sign up, add a login, copy it, log out.

### Inputs

`TASKS.md` K4, `main` at b0bc91e, `https://lockbox-hub.vercel.app`.

### Skills used

None.

### Exact actions

- [x] Deploy `main` to production.
- [x] Check the live pages, security headers and that protected routes refuse visitors.
- [x] The user signs up, verifies by email, logs in, adds a login, copies it and logs out.
- [x] Check the database holds only ciphertext for that login, and the Vercel runtime logs hold no passwords.

### Acceptance criteria

- Every case in `test.md` passes.

### Result report

2026-12-24.

- On the live site: sign up, verification email and link, log in (one wrong password first, refused), add a login, view its password and log out all worked.
- Copying the password was confirmed in a second log in (copy event recorded at 11:36).
- The stored item is encrypted bytes with a 12-byte IV; the password hash is Argon2id.
- Vercel logs show paths and status codes, with no request bodies or passwords.
- Note: the verification link's token appears in the request log path. It is single-use and already used; only the Vercel account can read the logs.
