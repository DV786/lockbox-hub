# Test: Step B5 (crypto unit tests)

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test` Expected: 41 tests pass, 4 of them in `tests/unit/crypto-chain.test.ts`.
- [x] **2.** `npm run lint` and `npm run typecheck` Expected: no errors.
- [x] **3.** In `src/lib/crypto/kdf.ts`, change `"NFC"` to `"NFD"` and run `npm test`. Expected: 1 test fails. Restore with `git checkout -- src/lib/crypto/kdf.ts`.
- [x] **4.** `git status --short src` Expected: no output (no source change in this step).
