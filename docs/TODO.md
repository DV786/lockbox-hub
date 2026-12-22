# TODO: Current step

## D1. Sign up API

### Goal

`POST /api/auth/signup` validates the input and stores a new user with the KDF salt and settings, a server-side
hash of the auth key, and the wrapped vault key.

### Inputs

- `DESIGN.md` sections 3, 4.1, 4.2 and 4.7; `UI_DESIGN.md` 4.1 (email taken).
- Decisions: hash-wasm also hashes on the server. A test user may be created in the dev database and deleted after.

### Skills used

- `nextjs-best-practices`: route handler in `src/app/api/`, Node runtime, not a Server Action.
- `nodejs-backend-patterns`: ideas only (validate at the boundary, one atomic insert, no detail in error replies).
- `senior-fullstack`: the request body has to match what the browser crypto helpers produce.

### Exact actions

- [x] Add `zod`; schema in `src/lib/validation/auth.ts`.
- [x] `src/lib/auth/password-hash.ts`: Argon2id hash of the auth key, settings in `config.ts`.
- [x] `src/app/api/auth/signup/route.ts`.
- [x] Unit tests; record the request and replies in `DESIGN.md`.

### Acceptance criteria

- A valid request returns 201 and stores one row. The auth key itself is not stored.
- Invalid input returns 400 and stores nothing. Unknown fields (such as a master password) are invalid.
- A taken email returns 409 and leaves the existing account unchanged.
- No request body or key is logged.

### Not in this step

Sign up page (D2), verification email (D3), rate limit (D8).

### Result report

All of docs/test.md passed: 76 unit tests, lint, typecheck, build, and live calls on the dev database (test row deleted).

Security self-review (`code-reviewer`): no defect found in this step. Open until later steps: no rate limit (D8), and a 409
still tells a caller that an email has an account.

**Next:** commit when asked, then D2 (sign up page).
