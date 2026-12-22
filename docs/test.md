# Test: D2 sign up page

Tick a box when the result matches "Expected". Run commands from the repo root.

- [x] **1.** `npm test` Expected: all pass, including "builds a request the server accepts".
- [x] **2.** `npm run lint` and `npm run typecheck` Expected: no errors.
- [x] **3.** `npm run test:e2e` Expected: all pass. The sign up tests cover success, taken email, server error,
  mismatched passwords, the required checkbox, 320px width and no CSP violations.
- [x] **4.** Open `/signup` and look at it. Expected: centered card, warning above the button, visible focus ring,
  show/hide works on both password fields.
