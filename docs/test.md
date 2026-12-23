# Test: G2. Write login success and failure events

Run commands from the repo root. Test 3 needs `npm run dev` on port 5000.

- [x] **1.** `npm test -- login` Expected: all pass.
- [x] **2.** `npm test`, `npm run lint`, `npm run typecheck` Expected: no errors.
- [x] **3.** On port 5000, with a test user: wrong password, unverified email, unknown email, right password, then
  tries until blocked. Expected: the events in the acceptance criteria, with the IP and browser; test rows deleted.
