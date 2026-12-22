# Test: Step C1 (password generator)

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test` Expected: 47 tests pass, 5 of them in `tests/unit/generator.test.ts`.
- [x] **2.** `npm run lint` and `npm run typecheck` Expected: no errors.
- [x] **3.** `head -2 src/lib/generator/password.ts` Expected: imports `client-only`.
- [x] **4.** `grep -c "Math.random" src/lib/generator/password.ts` Expected: 0.
- [x] **5.** `grep -rn "lib/generator" src` Expected: no output (no screen uses it yet).
