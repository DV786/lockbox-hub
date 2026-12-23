# Test: Phase G review fix

Run commands from the repo root. Test 2 needs `npm run dev` on port 5000.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck` Expected: no errors.
- [x] **2.** `activity`, `login` and `vault-copy` end-to-end tests against port 5000, one worker. Expected: all pass.
- [x] **3.** `npm run test:e2e` Expected: all pass.
