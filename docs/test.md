# Test: H1. Session timeout setting

Run commands from the repo root.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck` Expected: no errors.
- [x] **2.** `npx playwright test settings session --workers=1` Expected: all pass.
- [x] **3.** `npm run test:e2e` (the top bar changed on every signed-in page). Expected: all pass.
- [x] **4.** Look at the page and the menu at desktop and phone width.
