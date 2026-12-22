# Test: Step B1 (Argon2id key derivation)

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test` Expected: 21 tests pass, 6 of them in `tests/unit/kdf.test.ts`.
- [x] **2.** `npm run lint` and `npm run typecheck` Expected: no errors.
- [x] **3.** `npm run test:e2e` Expected: 7 passed.
- [x] **4.** `grep -n "wasm-unsafe-eval" src/proxy.ts` Expected: in `script-src`.
- [x] **5.** `grep -rn "lib/crypto/kdf" src` Expected: no output (no screen uses it yet).
- [x] **6.** `head -3 src/lib/crypto/kdf.ts` Expected: imports `client-only`.
- [x] **7.** `git status --short` Expected: no `tmp-*` file or `src/app/tmp-kdf`.
