# Tasks: Lockbox Hub (v1 build list)

Work top to bottom. Tick a box only when the step's acceptance criteria pass. Each step should be a small, reviewable change.

## Phase 0: UI design (do first)

Read `UI_DESIGN.md` before any frontend work. It holds the design tokens, screens, components, copy text, and accessibility rules.

- [x] 0.1. Check `UI_DESIGN.md` against `REQUIREMENTS.md`: every requirement with a screen or UI behavior has a matching section in the design
- [x] 0.2. Confirm the copy text in `UI_DESIGN.md` section 4 matches the rules in `PRD.md`
- [x] 0.3. Make low-fidelity wireframes for each screen in section 4, at phone and desktop widths (optional tool, for example Figma or paper photos)
- [x] 0.4. Get the design owner's sign-off on the colors, the name, and the open points in `UI_DESIGN.md` section 10
- [x] 0.5. Turn the section 2 tokens into the theme file in the project (done in step A1 or the first UI step)

## Phase A: Setup

- [x] A1. Create the Next.js project (App Router, TypeScript, Tailwind CSS, ESLint, src folder)
- [x] A2. Add test tools (unit test runner, end-to-end test runner) and the npm scripts listed in README
- [x] A3. Add `.env.example` with the variables listed in README
- [x] A4. Set up Neon database and connect Drizzle ORM
- [x] A5. Write the database schema for all tables in DESIGN.md section 3
- [x] A6. Generate and run the first migration
- [x] A7. Add security headers and a basic proxy file (`src/proxy.ts`; Next.js 16 name for middleware)

## Phase B: Encryption helpers (no UI yet)

- [x] B1. Add Argon2id key derivation helper (browser)
- [x] B2. Add HKDF helper to split the master key into auth key and wrap key
- [x] B3. Add AES-256-GCM encrypt and decrypt helpers
- [x] B4. Add vault key creation and wrap/unwrap helpers
- [x] B5. Unit tests for all crypto helpers (known test vectors, wrong key fails, tampered data fails)

## Phase C: Password generator

- [x] C1. Add generator function using secure random values
- [x] C2. Support length and character type options, and block empty selections
- [x] C3. Unit tests (length, character types, randomness check, empty selection error)

## Phase D: Authentication

- [x] D1. Sign up API: validate input, store user with salt, auth hash, wrapped vault key
- [x] D2. Sign up page UI with warning about vault wipe on reset
- [x] D3. Email verification: send email, verify token, expire after use
- [x] D4. Login API: return salt and KDF params (same shape for unknown emails), check auth key, create session
- [x] D5. Login page UI, generic error message
- [x] D6. Logout API and button (clears vault key from memory)
- [x] D7. Session cookie settings and session timeout (1 hour or 1 day from user settings)
- [x] D8. Rate limit on login, sign up and resend verification
- [x] D9. Route protection: vault and settings pages need a valid session

- [x] D10. Send email through Gmail with an app password (adds `nodemailer`; development still prints the link without credentials)

## Phase E: Vault

- [x] E1. Vault list API (returns encrypted items for the user only)
- [x] E2. Vault list page: decrypt in browser and show name and website
- [x] E3. Add login API and page form (name, URL, username, password)
- [x] E4. Password field: show/hide toggle, Generate button wired to the generator
- [x] E5. View item page
- [x] E6. Edit item API and page
- [x] E7. Delete item API with confirmation dialog
- [x] E8. Copy username and copy password buttons, with clipboard auto-clear

## Phase F: Password reset

- [x] F1. Reset request API (same response for any email) and email with 30-minute link
- [x] F2. Reset page: warning about vault wipe, then new master password form
- [x] F3. Reset confirm API: check token, delete vault items, update keys, delete sessions, mark token used
- [x] F4. Tests: expired token fails, used token fails, vault is empty after reset
- [x] F5. A completed reset also marks the email verified, so the owner can take back an address someone else signed up with (request and reset must work for unverified accounts)

## Phase G: Audit log

- [x] G1. Audit writer helper
- [x] G2. Write login success and failure events
- [x] G3. Write password viewed and password copied events from the API
- [x] G4. Activity page listing the user's own events

## Phase H: Settings and theme

- [x] H1. Settings API and page: session timeout (1 hour or 1 day)
- [x] H2. Theme toggle: dark default, light option, saved per user
- [x] H3. Check both themes for contrast

## Phase I: Responsive layout and accessibility

- [ ] I1. Phone layout for all pages
- [ ] I2. Tablet and desktop layout (list and detail side by side)
- [ ] I3. Keyboard-only walk through every page
- [ ] I4. Focus styles, labels, and screen reader error announcements
- [ ] I5. Run an accessibility check tool and fix critical issues

## Phase J: Testing

- [ ] J1. End-to-end test: sign up, verify, log in, add login, copy, log out
- [ ] J2. End-to-end test: wrong password shows generic error
- [ ] J3. End-to-end test: reset wipes vault
- [ ] J4. End-to-end test: session timeout logs the user out
- [ ] J5. Confirm no plain-text passwords in database rows or server logs

## Phase K: Deploy

- [ ] K1. Create Vercel project linked to the repo (Hobby plan)
- [ ] K2. Set environment variables on Vercel
- [ ] K3. Run migrations on Neon production database
- [ ] K4. Smoke test on the live URL (sign up, add login, copy, log out)
- [ ] K5. Write a short launch checklist and usage limit check
