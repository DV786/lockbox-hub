# Test: Step C2 (generator options)

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test` Expected: 52 tests pass, 10 of them in `tests/unit/generator.test.ts`.
- [x] **2.** `npm run lint` and `npm run typecheck` Expected: no errors.
- [x] **3.** `grep -c "Keep at least one option on." src/lib/generator/password.ts` Expected: 1.
- [x] **4.** `grep -rn "lib/generator" src` Expected: no output (no screen uses it yet).
