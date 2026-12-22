# Test: Phase A code review fixes

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test` Expected: 15 tests pass, including the database client and proxy matcher tests.
- [x] **2.** `npm run test:e2e` Expected: 7 passed. It builds the app and serves it on port 5100, then stops it.
- [x] **3.** In the same run: "prefetch headers do not switch the security headers off" passes.
- [x] **4.** In the same run: "the 404 page is styled and reports no CSP violations" passes.
- [x] **5.** Delete `.next/types` and `next-env.d.ts`, then `npm run typecheck` Expected: no errors.
- [x] **6.** `npm run lint` Expected: no errors.
- [x] **7.** `grep -n "22.12" package.json README.md CLAUDE.md` Expected: a match in each file.
- [ ] **8.** Open an unknown address such as `/abc` in your browser. Expected: centered "Page not found" with a "Go to home page" link that works with keyboard focus.
