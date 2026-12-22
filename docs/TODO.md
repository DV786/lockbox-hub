# TODO: Current step

## D9. Route protection

### Goal

Vault, settings and activity pages open only with a valid session. Otherwise the visitor gets the login page.

### Inputs

- `DESIGN.md` 2 (`proxy.ts`), 4.5; `UI_DESIGN.md` 4.3 and 6.3.
- Decision: end-to-end tests create their own test user and session in the dev database and delete them.

### Skills used

- `nextjs-best-practices`: cheap cookie check in `proxy.ts`, real check in the server page, next to the data.
- `senior-architect`: two layers, because a proxy matcher mistake must not expose a page.
- `code-reviewer`: security-sensitive step.

### Exact actions

- [x] `requireSession` for server pages, used by `/vault`; redirect in `proxy.ts`.
- [x] Test session helper; update the browser tests that open `/vault`.
- [x] Unit, end-to-end and live checks; record it in `DESIGN.md`.

### Acceptance criteria

- No session cookie: redirected to `/login`, with the security headers.
- A cookie for a missing or expired session: redirected to `/login?expired=1`, and the page is not rendered.
- A valid session opens the page. Checking it does not extend it.

### Not in this step

The settings and activity pages (H1, G4). They must call `requireSession` when built.

### Result report

All of docs/test.md passed: 122 unit and 30 end-to-end tests (six full runs in a row), lint, typecheck, and a real log
in and log out on the dev database. No test user left.

One browser test failed now and then: it expired the session while the page's first activity request was still on its
way. The test now waits for that reply. The app behaved correctly.

`code-reviewer` self-check: no defect found. Limits: with a SameSite=Strict cookie, following a link to `/vault` from
another site shows the login page; a reload keeps the session but loses the vault key (E2).

**Next:** commit when asked, then the Phase D review and pull request. D10 (Gmail) is still open.
