# Test: Step B3 (AES-256-GCM helpers)

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test` Expected: 32 tests pass, 6 of them in `tests/unit/aes.test.ts`.
- [x] **2.** `npm run lint` and `npm run typecheck` Expected: no errors.
- [x] **3.** `head -2 src/lib/crypto/aes.ts` Expected: imports `client-only`.
- [x] **4.** `grep -rn "lib/crypto/aes" src` Expected: no output (no screen uses it yet).
- [x] **5.** `grep -c "encrypted with the master key" docs/DESIGN.md` Expected: 0.
