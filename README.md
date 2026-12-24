# Lockbox Hub

Lockbox Hub is a personal password manager web app. Users sign up with email and a master password, then save their logins in an encrypted vault. The server never sees the master password or the saved passwords in plain text (zero-knowledge, end-to-end encryption).

## Status

Phase A (project setup) is done. Features are not built yet. Read `docs/V1/PRD.md` for scope and `docs/V1/DESIGN.md` for the technical plan.

## Tech stack

- Next.js (App Router) with TypeScript
- Tailwind CSS for styling
- PostgreSQL, hosted on Neon (free tier)
- Hosting on Vercel (Hobby plan, personal use only)

## Prerequisites

- Node.js 22.12 or newer (the database driver needs the built-in WebSocket)
- npm
- A Neon PostgreSQL database (free) and its connection string
- A Gmail account with 2-Step Verification and an app password, for verification and reset emails

## Installation

1. Clone the repo and open the folder.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env.local` and fill in:
   - `DATABASE_URL` (Neon connection string)
   - `SESSION_SECRET` (long random string)
   - `GMAIL_USER` and `GMAIL_APP_PASSWORD` (the account that sends email, and its app password)
   - `APP_URL` (for example `http://localhost:5000`)
4. Run database migrations: `npm run db:migrate`

## How to run

- Development: `npm run dev`, then open http://localhost:5000
- Production build: `npm run build`, then `npm start`

## How to test

- Unit tests (crypto helpers, password generator, validation): `npm test`
- End-to-end tests: `npm run test:e2e` (builds the app and serves it on port 5100). First time only: `npx playwright install chromium`
- Lint and type check: `npm run lint` and `npm run typecheck`

## Important notes

- If a user resets their master password by email, the vault is wiped. The data cannot be recovered because the server cannot decrypt it. The app must show this warning before the reset.
- Free hosting plans have usage limits. Check the Vercel and Neon usage pages.
