# Test: I5. Accessibility check tool

Run commands from the repo root.

- [x] **1.** `npm test`, `npm run lint`, `npm run typecheck` Expected: no errors.
- [x] **2.** `npx playwright test a11y` Expected: signed-out, vault, settings, activity, dialog and error screens have no violations.
- [x] **3.** `npm run test:e2e` Expected: all pass.
