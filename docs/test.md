# Test: Step B2 (HKDF key split)

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test` Expected: 26 tests pass, 5 of them in `tests/unit/hkdf.test.ts`.
- [x] **2.** `npm run lint` and `npm run typecheck` Expected: no errors.
- [x] **3.** `head -3 src/lib/crypto/hkdf.ts` Expected: imports `client-only`.
- [x] **4.** `grep -rn "lib/crypto/hkdf" src` Expected: no output (no screen uses it yet).
- [x] **5.** `git diff --stat package.json src/proxy.ts` Expected: no output (no new package, no policy change).
