# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

Lockbox Hub is a personal, zero-knowledge password manager (Next.js App Router, TypeScript, Tailwind, Drizzle ORM, PostgreSQL on Neon, hosted on Vercel Hobby). The repo is currently **docs only, with no code yet**. Build work follows `TASKS.md` top to bottom (Phase 0 UI design, A setup, B crypto, C generator, D auth, E vault, F reset, G audit, H settings/theme, I responsive/a11y, J testing, K deploy). `TODO.md` holds the single current step and its acceptance criteria.

Source-of-truth docs: `PRD.md` (scope, out-of-scope list), `REQUIREMENTS.md` (checklist), `DESIGN.md` (stack, schema, security flows, planned folder layout), `UI_DESIGN.md` (tokens, screens, components, exact copy text). Ask before guessing when a doc is silent; use the UI copy text exactly as written, and update `UI_DESIGN.md` first if copy must change.

## Commands (planned, defined in README; they exist only after TASKS A1–A3)

- `npm install`, `npm run dev` (http://localhost:3000), `npm run build`, `npm start`
- `npm run db:migrate` (Drizzle migrations)
- `npm test` (unit: crypto, generator, validation), `npm run test:e2e`
- `npm run lint`, `npm run typecheck`
- Env vars in `.env.local` (copy from `.env.example`): `DATABASE_URL`, `SESSION_SECRET`, `EMAIL_API_KEY`, `APP_URL`

## Architecture (the parts that span files)

**Zero-knowledge key chain** (`DESIGN.md` §4): master password → Argon2id + per-user `kdf_salt` → master key → HKDF splits it into an *auth key* (sent to server, hashed again with Argon2id, stored as `auth_hash`) and a *wrap key* (never leaves the browser). A random vault key, made at sign up, is AES-256-GCM wrapped with the wrap key and stored as `wrapped_vault_key`. Each vault item is encrypted in the browser with the vault key and a fresh IV. The server only ever sees ciphertext and the auth key. All crypto lives in client-only `src/lib/crypto/`; the vault key is held in memory only and cleared on logout or timeout.

**Login** returns salt and KDF params in the same response shape for unknown emails (no user enumeration), then checks the auth key, creates a session, and returns the wrapped vault key. Wrong credentials always show the generic "Email or master password is incorrect."

**Reset wipes the vault**: the server cannot decrypt, so a reset deletes all `vault_items`, replaces the key material, deletes all sessions, and marks the token used (30-minute, single-use). The warning must appear on sign up and on the reset page before confirming.

**Audit log** records only `login_success`, `login_failure`, `password_viewed`, `password_copied`; view and copy events are logged through the API by the browser.

## Rules that are easy to violate

- Never write passwords, keys or request bodies for auth/vault routes to logs; never put a password in a URL or toast.
- Session cookie: HttpOnly, Secure, SameSite=Strict; only the token hash is stored. Timeout is the user's 1h/1d setting.
- Rate limit login and reset; validate inputs on the server (zod in `src/lib/validation/`); security headers via `src/middleware.ts`.
- UI: tokens are CSS variables (dark default, `data-theme="light"`), WCAG 2.2 AA, 44px touch targets, visible focus ring, mobile-first (phone, tablet, desktop two-pane at 1024px+). Reuse the shared components in `UI_DESIGN.md` §5 and don't add screens, colors or components without design-owner approval. No keyboard shortcuts in v1.
- Out of scope for v1: mobile app, extension, import/export, 2FA, sharing, notes/cards, teams/SSO, recovery key, master password rules.

## Git workflow

`main` is production and `develop` is development. Create a new branch off `develop` for each phase and merge back into `develop`; never commit directly to `main`. Use the `/pr-description` skill for PR titles and descriptions.
