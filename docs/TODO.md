# TODO: Current step

## Step A7. Add security headers and a basic proxy file

### Goal

Send the security headers from `DESIGN.md` section 4.7 on every response, with a strict Content-Security-Policy that uses a fresh nonce per request. This is the last step of Phase A.

### Inputs

- `DESIGN.md` section 4.7 (Content-Security-Policy, Strict-Transport-Security, X-Frame-Options DENY, Referrer-Policy, X-Content-Type-Options)
- Next.js 16 docs in `node_modules/next/dist/docs/app/` (Proxy, Content Security Policy)
- User decisions: use `src/proxy.ts` (Next.js 16 renamed `middleware.ts`); use a nonce-based CSP, and turn off `cacheComponents` and `partialPrefetching`.

### Skills used

- `nextjs-best-practices`: the proxy file, `matcher`, and forcing per-request rendering.
- `senior-architect` (checklist only): the CSP trade-off (nonce vs `'unsafe-inline'`), written up and decided by the user.
- `nodejs-backend-patterns` (ideas only): the standard security header set.
- `code-reviewer`: not run yet. This step ends Phase A and is security-sensitive, so run it before the phase PR.

### Exact actions

1. Update the file name in `CLAUDE.md`, `DESIGN.md` and `TASKS.md` from `middleware.ts` to `proxy.ts` (docs first).
2. Add `src/proxy.ts`: a nonce per request, the five headers, a matcher that skips static build files and prefetches.
3. Add `export const dynamic = "force-dynamic"` to the root layout. Set `cacheComponents` and `partialPrefetching` to `false` in `next.config.ts`.
4. Add `tests/unit/proxy.test.ts` and `tests/e2e/security-headers.spec.ts`.
5. Test in development and in a real production build. Add a CSP note to `CLAUDE.md`. Tick A7 in `TASKS.md`.
6. Do not add route protection (phase D), rate limiting (D8), or any page.

### Acceptance criteria

- [x] The five headers are on every matched response, including unknown routes and `/api/...`
- [x] The CSP nonce is new on each request, and Next.js puts the same nonce on its scripts
- [x] The production CSP has no `'unsafe-inline'` and no `'unsafe-eval'`, and includes `upgrade-insecure-requests`
- [x] The page hydrates in a real browser with no CSP violations (development and production)
- [x] `npm run build` shows the routes as dynamic
- [x] `npm test`, `lint`, `typecheck`, `build` and `npm run test:e2e` pass
- [x] No route protection, rate limit, or new screen was added

## Step A7 result

**Files:** `src/proxy.ts` (new), `src/app/layout.tsx` (`dynamic = "force-dynamic"`), `next.config.ts` (`cacheComponents: false`, `partialPrefetching: false`), `tests/unit/proxy.test.ts` (7 tests), `tests/e2e/security-headers.spec.ts` (4 tests). Docs: `CLAUDE.md`, `DESIGN.md`, `TASKS.md` (file name, CSP note).

**Headers:**
- `Content-Security-Policy`: `default-src 'self'`; scripts `'self'` + nonce + `'strict-dynamic'`; styles `'self'` + nonce; images `'self' blob: data:`; `object-src 'none'`; `base-uri`, `form-action` `'self'`; `frame-ancestors 'none'`; `upgrade-insecure-requests` (production only).
- `Strict-Transport-Security: max-age=63072000; includeSubDomains`
- `X-Frame-Options: DENY`
- `Referrer-Policy: no-referrer` (chosen over `strict-origin-when-cross-origin` because reset and verify links carry a token in the URL)
- `X-Content-Type-Options: nosniff`

**Development differs on purpose:** it adds `'unsafe-eval'` (React debugging) and `'unsafe-inline'` for styles, and skips `upgrade-insecure-requests` so `http://localhost` works.

**Things to know:**
- Every page is now rendered per request. `npm run build` shows `ƒ` (dynamic) for all routes. This is the price of the nonce.
- Any new inline or third-party script needs the nonce. Argon2 in the browser (phase B) will need `'wasm-unsafe-eval'` in `script-src`: add only that, and update the unit test.
- No `Permissions-Policy` or cross-origin headers were added, because the design does not list them. Say so if you want them.
- A first e2e run left a dev server running on port 5000 (started by Playwright). It was stopped by hand, and two later runs left nothing behind. If `npm start` or `npm run dev` says port 5000 is in use, look for a leftover `next dev`.

**Skills used (result):** `nextjs-best-practices` and `senior-architect` led to the proxy name, the dynamic-rendering requirement and the CSP trade-off. `nodejs-backend-patterns` confirmed the header set. `code-reviewer` is still to run.

**Open questions:** none.

**Next:** Phase A is complete. Before the phase PR: run `code-reviewer` on the branch, reset the Neon password (it was pasted in chat), push `phase-a-setup`, open the PR into `develop`. Then Phase B, step B1 (Argon2id key derivation in the browser). Not started.
