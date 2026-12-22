# Test: Step B4 (vault key)

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test` Expected: 37 tests pass, 5 of them in `tests/unit/vault-key.test.ts`.
- [x] **2.** `npm run lint` and `npm run typecheck` Expected: no errors.
- [x] **3.** `head -2 src/lib/crypto/vault-key.ts` Expected: imports `client-only`.
- [x] **4.** `grep -rn "lib/crypto/vault-key" src` Expected: no output (no screen uses it yet).
- [x] **5.** `git diff --stat package.json drizzle src/lib/db` Expected: no output (no new package or migration).
