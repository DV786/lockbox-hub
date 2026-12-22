# Test: Phase B code review fixes

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test` Expected: 42 tests pass, including "rejects settings above the maximum".
- [x] **2.** `npm run lint` and `npm run typecheck` Expected: no errors.
- [x] **3.** `grep -n "params: KdfParams," src/lib/crypto/kdf.ts` Expected: one match, with no default value.
- [x] **4.** `git diff HEAD -- tests/unit/crypto-chain.test.ts | grep -cE "^[-+]const (MASTER|AUTH_KEY)"` Expected: 0.
