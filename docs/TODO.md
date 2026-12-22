# TODO: Current step

## E1. Vault list API

### Goal

`GET /api/vault/items` returns the signed-in user's encrypted items, and nobody else's.

### Inputs

- `TASKS.md` E1; `DESIGN.md` 3 (`vault_items`), 4.4 and 4.5.

### Skills used

- `nextjs-best-practices`: route handler.
- `nodejs-backend-patterns`: ideas only (session check, fixed error messages).

### Exact actions

- [x] `src/app/api/vault/items/route.ts` with `GET`.
- [x] Reply shape in `DESIGN.md` 4.4.
- [x] Unit and end-to-end tests.

### Acceptance criteria

- No session or an expired one: 401 `no_session`.
- A user gets only their own items, oldest first, as base64 ciphertext and IV.
- The reply is not cached. Listing does not extend the session.

### Result report

All of docs/test.md passed: 139 unit and 32 end-to-end tests, lint, typecheck, build, and no test user left.

No paging: a personal vault is small. The list page that uses this API is E2.

**Next:** commit when asked, then E2.
