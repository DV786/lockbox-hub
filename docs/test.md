# Test: Step A7 (security headers and proxy)

Run these checks after step A7. Tick a box when the result matches "Expected". Run commands from the repo root. Nothing may be listening on port 5000 before you start (`netstat -ano | findstr :5000`).

## A. Scope

- [x] **A1.** `grep -n "A7\.\|B1\." docs/TASKS.md` Expected: A7 is `[x]`; B1 is `[ ]`.
- [x] **A2.** `git status --short` Expected: `src/proxy.ts`, `src/app/layout.tsx`, `next.config.ts`, `tests/`, `docs/`, `CLAUDE.md` only. No `middleware.ts`, no new page, no `src/app/api`.
- [x] **A3.** `grep -rn "src/middleware.ts" CLAUDE.md README.md docs/DESIGN.md docs/TASKS.md` Expected: no output (the old path is gone; `CLAUDE.md` still mentions the rename once).

## B. Config

- [x] **B1.** `grep -n "cacheComponents\|partialPrefetching" next.config.ts` Expected: both are `false`.
- [x] **B2.** `grep -n "force-dynamic" src/app/layout.tsx` Expected: present.
- [x] **B3.** `ls src/proxy.ts src/middleware.ts` Expected: `proxy.ts` exists; `middleware.ts` does not.

## C. Unit tests

- [x] **C1.** `npm test` Expected: 14 tests pass (7 schema, 7 proxy).

## D. Development server (real browser)

- [x] **D1.** `npm run test:e2e` Expected: 5 passed. Playwright starts `npm run dev` on port 5000.
- [x] **D2.** After D1: `netstat -ano | findstr :5000` Expected: nothing listening. If a `next dev` is left, stop it.

## E. Production build (the strict policy)

- [x] **E1.** `npm run build` Expected: succeeds; the route list shows `ƒ` (dynamic) for `/` and `/_not-found`, and a `Proxy` line.
- [x] **E2.** `npm start` (leave it running), then in another terminal `curl -s -D - -o NUL http://localhost:5000/` Expected: all five headers; the CSP has `nonce-`, `'strict-dynamic'`, `upgrade-insecure-requests`, and no `unsafe-inline` and no `unsafe-eval`.
- [x] **E3.** With that server running: `npx playwright test` Expected: 5 passed (it reuses the server).
- [x] **E4.** Stop the `npm start` server (Ctrl+C). Expected: nothing listening on port 5000.

## F. Behavior

- [x] **F1.** Request `/` twice and compare the `nonce-` values. Expected: different.
- [x] **F2.** Request `/api/nope` and `/does-not-exist`. Expected: status 404, with `X-Frame-Options: DENY` and `X-Content-Type-Options: nosniff`.
- [x] **F3.** Request `/_next/static/...` or `/favicon.ico`. Expected: no `Content-Security-Policy` header (static files are skipped on purpose).

## G. Not broken

- [x] **G1.** `npm run lint`, `npm run typecheck` Expected: no errors.

## H. Not included

- [x] **H1.** No route protection, rate limit, new screen or API route exists yet.
