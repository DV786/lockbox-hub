# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

Lockbox Hub is a personal, zero-knowledge password manager (Next.js App Router, TypeScript, Tailwind, Drizzle ORM, PostgreSQL on Neon, hosted on Vercel Hobby). Phase A (setup) is built; features start in phase B. Build work follows `docs/V1/TASKS.md` top to bottom (Phase 0 UI design, A setup, B crypto, C generator, D auth, E vault, F reset, G audit, H settings/theme, I responsive/a11y, J testing, K deploy). `docs/V1/TODO.md` holds the single current step and its acceptance criteria.

Source-of-truth docs (in `docs/V1/`): `docs/V1/PRD.md` (scope, out-of-scope list), `docs/V1/REQUIREMENTS.md` (checklist), `docs/V1/DESIGN.md` (stack, schema, security flows, planned folder layout), `docs/V1/UI_DESIGN.md` (tokens, screens, components, exact copy text). Ask before guessing when a doc is silent; use the UI copy text exactly as written, and update `docs/V1/UI_DESIGN.md` first if copy must change.

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.


## Introduction 

I’m a full stack developer with around 3 years of experience, transitioning from React and NestJS-based architectures to building applications using Next.js. I aim to deepen my understanding of frontend architecture, performance optimization, and scalable UI systems.

When providing code or solutions:

- Explain architectural decisions, especially around component structure, routing, and data fetching strategies in Next.js
- Highlight optimizations (e.g., SSR, SSG, caching, rendering patterns) and justify why they improve performance or maintainability
- Share best practices for building scalable and reusable UI components
- Point out trade-offs and potential pitfalls in real-world scenarios
- Focus on clean, maintainable, and production-ready code

## Commands

- `npm install`, `npm run dev` (http://localhost:5000), `npm run build`, `npm start`
- `npm run db:migrate` (Drizzle migrations)
- `npm test` (unit: crypto, generator, validation), `npm run test:e2e` (builds the app and serves it on port 5100, so the production CSP is what gets tested)
- `npm run lint`, `npm run typecheck`
- Requires Node.js 22.12 or newer
- Env vars in `.env.local` (copy from `.env.example`): `DATABASE_URL`, `SESSION_SECRET`, `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `APP_URL`

## Architecture (the parts that span files)

**Zero-knowledge key chain** (`docs/V1/DESIGN.md` §4): master password → Argon2id + per-user `kdf_salt` → master key → HKDF splits it into an *auth key* (sent to server, hashed again with Argon2id, stored as `auth_hash`) and a *wrap key* (never leaves the browser). A random vault key, made at sign up, is AES-256-GCM wrapped with the wrap key and stored as `wrapped_vault_key`. Each vault item is encrypted in the browser with the vault key and a fresh IV. The server only ever sees ciphertext and the auth key. All crypto lives in client-only `src/lib/crypto/`; the vault key is held in memory only and cleared on logout or timeout.

**Login** returns salt and KDF params in the same response shape for unknown emails (no user enumeration), then checks the auth key, creates a session, and returns the wrapped vault key. Wrong credentials always show the generic "Email or master password is incorrect."

**Reset wipes the vault**: the server cannot decrypt, so a reset deletes all `vault_items`, replaces the key material, deletes all sessions, and marks the token used (30-minute, single-use). The warning must appear on sign up and on the reset page before confirming.

**Audit log** records only `login_success`, `login_failure`, `password_viewed`, `password_copied`; view and copy events are logged through the API by the browser.

## Rules that are easy to violate

- Never write passwords, keys or request bodies for auth/vault routes to logs; never put a password in a URL or toast.
- Session cookie: HttpOnly, Secure, SameSite=Strict; only the token hash is stored. Timeout is the user's 1h/1d setting.
- Rate limit login and reset; validate inputs on the server (zod in `src/lib/validation/`); security headers via `src/proxy.ts` (Next.js 16 renamed `middleware.ts` to `proxy.ts`).
- UI: tokens are CSS variables (dark default, `data-theme="light"`), WCAG 2.2 AA, 44px touch targets, visible focus ring, mobile-first (phone, tablet, desktop two-pane at 1024px+). Reuse the shared components in `docs/V1/UI_DESIGN.md` §5 and don't add screens, colors or components without design-owner approval. No keyboard shortcuts in v1.
- Out of scope for v1: mobile app, extension, import/export, 2FA, sharing, notes/cards, teams/SSO, recovery key, master password rules.

## Next.js conventions

The `nextjs-best-practices` skill (`.claude/skills/`) applies, with these exceptions for Lockbox Hub:

- Server Components are the default. Use `'use client'` for screens that touch the vault key or crypto (sign up, login, vault, generator, settings). Vault data is encrypted, so the browser must fetch it from the API and decrypt it. Fetching in client components is correct there.
- Use API route handlers (`src/app/api/`), not Server Actions, as `docs/V1/DESIGN.md` plans. Validate input with zod. Do not use the Edge runtime: server-side Argon2 needs the Node runtime (`export const runtime = "nodejs"`).
- Add `loading.tsx` and `error.tsx` for each route group. Skip Open Graph, canonical URL and other marketing metadata: this is a private app.
- `nodejs-backend-patterns` is generic Express/Fastify guidance. Use only its ideas (error classes, input validation, transactions, graceful errors). Do not copy its stack: no Express/Fastify, JWT, bcrypt, Redis or Mongoose, and no controller/service/repository folders. Lockbox Hub uses route handlers, session cookies, Argon2id, Postgres and Drizzle, as in `docs/V1/DESIGN.md`.
- `code-reviewer` is for reviews before a PR. Its rules never override this file or `docs/`.
- `senior-architect` and `senior-fullstack` are short checklists. Their Python scripts are empty templates (they print an empty report): do not run them or use them to scaffold. Their Docker, Kubernetes and other-stack advice does not apply. `docs/V1/DESIGN.md` wins on any design question.
- CSP: `src/proxy.ts` sets a nonce-based Content-Security-Policy, so every page must render per request (`export const dynamic = "force-dynamic"` in the root layout) and `cacheComponents` and `partialPrefetching` stay `false` in `next.config.ts`. Never add `'unsafe-inline'` or `'unsafe-eval'` to the production policy. A new inline script or third-party script needs the nonce (`x-nonce` header). `'wasm-unsafe-eval'` is in `script-src` for Argon2id in the browser; it does not allow JavaScript `eval`.
- Read `node_modules/next/dist/docs/` before using a Next.js API (see `AGENTS.md`), since this Next.js version may differ from what you remember.

## Skills per step

Every step's `docs/V1/TODO.md` has a "Skills used" section, written before the work starts. It names each skill applied and why (or "none"), and the result report says what each changed. Pick from:

- `nextjs-best-practices`: pages, layouts, route handlers, loading and error states (phases A, D to I).
- `nodejs-backend-patterns`: API routes, errors, validation, transactions, database code (phases A4 to A6, D to G). Ideas only.
- `senior-architect`: a design decision or trade-off, or a change to `docs/V1/DESIGN.md`.
- `senior-fullstack`: a step that spans the browser, API and database together.
- `code-reviewer`: before each phase PR, and after any security-sensitive step (B, D, F).

## Git workflow

`main` is production and `develop` is development. Create a new branch off `develop` for each phase or change, push it, and merge it into `develop` through a pull request, never with a local merge. Never commit directly to `main`. Use the `/pr-description` skill for PR titles and descriptions.
