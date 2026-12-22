# TODO: Current step

## Phase A code review fixes (before the phase PR)

### Goal

Fix the seven findings from the `code-reviewer` run on `phase-a-setup` (5 medium, 2 low).

### Inputs

- The review of `origin/develop...phase-a-setup`
- User decision: 404 page text "Page not found" / "The page you are looking for does not exist." / "Go to home page"

### Skills used

- `code-reviewer`: produced the findings.
- `nextjs-best-practices`: `not-found.tsx` and the proxy matcher.

### Exact actions and result

- [x] 1. Prefetch requests had no security headers: removed the `missing` block from the proxy matcher.
- [x] 2. The default 404 page broke under the production CSP: added `src/app/not-found.tsx` (classes only), with its copy in `UI_DESIGN.md` section 4.12.
- [x] 3. The database connection fails on Node 20: Node 22.12 or newer is now required (`package.json` `engines`, README).
- [x] 4. `typecheck` failed on a fresh clone: the script is now `next typegen && tsc --noEmit`.
- [x] 5. An idle database connection error could crash the server: added a pool `error` listener with a fixed message.
- [x] 6. The production CSP had no browser test: `test:e2e` now builds the app and serves it on port 5100.
- [x] 7. `CLAUDE.md` and `README.md` still said the project had no code.

### Acceptance criteria

- [x] `npm run lint`, `typecheck` (also without generated files), `npm test` (15) and `npm run test:e2e` (7) pass
- [x] No new screen beyond the approved 404 page

**Next:** push `phase-a-setup`, open the PR into `develop`. Reset the Neon password if not done. Then Phase B, step B1. Not started.
