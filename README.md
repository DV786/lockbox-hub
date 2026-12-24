# Lockbox Hub

A personal password manager that runs in the browser. You sign up with an email and a master password, then save your logins in an encrypted vault. The server never sees your master password or your saved logins.

**Live app:** https://lockbox-hub.vercel.app

<p>
  <img src="docs/V1/screens/light/vault-phone.png" width="180" alt="Vault on a phone, light theme">
  <img src="docs/V1/screens/light/add-login-phone.png" width="180" alt="Add login with the password generator, on a phone">
  <img src="docs/V1/screens/dark/login-detail-desktop.png" width="520" alt="Vault and login detail on a desktop, dark theme">
</p>

All screens: [docs/V1/SCREENS.md](docs/V1/SCREENS.md)

## What it does

- Sign up with email verification, log in and log out
- Add, view, edit and delete logins (name, website, username, password)
- Copy a username or password; a copied password is cleared from the clipboard after 30 seconds
- Generate strong passwords
- Reset a forgotten master password by email (this wipes the vault)
- See recent activity: logins, failed logins, passwords viewed and copied
- Dark and light themes, and a session timeout of 1 hour or 1 day
- Works on phone, tablet and desktop

Not in version 1: mobile app, browser extension, import or export, two-factor login, sharing, secure notes or cards. See [the PRD](docs/V1/PRD.md) for the full list.

## How your data stays private

This design is called **zero-knowledge**: encryption happens in your browser, so the server only stores data it cannot read.

```
master password
   │  Argon2id, with a salt for your account
   ▼
master key ──► auth key   sent to the server to log in (the server stores only a hash of it)
          └──► wrap key   never leaves the browser; it locks the vault key

vault key ──► encrypts every login (AES-256-GCM) before it is sent
```

| The server stores | The server never gets |
|---|---|
| Your email | Your master password |
| A hash of the auth key | The master key, wrap key or unlocked vault key |
| The vault key, encrypted | Names, websites, usernames or passwords of your logins |
| Your logins, encrypted | |
| Sessions and activity, with IP address and browser | |

It can also see how many logins you have and when they changed.

**If you forget your master password, your saved logins are lost.** A reset gives you a new, empty vault, because nobody can decrypt the old one.

Details: [docs/V1/DESIGN.md](docs/V1/DESIGN.md), section 4.

## Tech stack

| Part | Choice |
|---|---|
| App | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Database | PostgreSQL on Neon, with Drizzle ORM |
| Encryption | Web Crypto (AES-256-GCM, HKDF), Argon2id through `hash-wasm` |
| Email | Gmail through Nodemailer |
| Tests | Vitest and Playwright |
| Hosting | Vercel |

## Run it on your computer

You need Node.js 22.12 or newer, npm, and a free [Neon](https://neon.com) database.

1. Clone the repository and install: `npm install`
2. Copy `.env.example` to `.env.local` and fill it in:

   | Variable | What it is |
   |---|---|
   | `DATABASE_URL` | Neon connection string |
   | `SESSION_SECRET` | Long random text; `.env.example` shows how to make one |
   | `GMAIL_USER` | Gmail account that sends the emails |
   | `GMAIL_APP_PASSWORD` | [App password](https://myaccount.google.com/apppasswords) for that account (needs 2-Step Verification) |
   | `APP_URL` | `http://localhost:5000` |

   In development you can leave both Gmail values empty. Emails, with their links, are then printed in the terminal.
3. Create the tables: `npm run db:migrate`
4. Start: `npm run dev`, then open http://localhost:5000

For a production build, run `npm run build` and then `npm start`. A production build needs the Gmail values.

## Test it

| Command | What it checks |
|---|---|
| `npm test` | Unit tests |
| `npm run test:e2e` | The whole app in a real browser, on port 5100. First time: `npx playwright install chromium` |
| `npm run lint` | Code style |
| `npm run typecheck` | Types |

The end-to-end tests use the database in `.env.local`. They create test users and delete them afterwards, so use a database you are happy to test against.

To try the API by hand, use the [Postman collection](docs/V1/postman/README.md).

## Deploy to Vercel

1. Import the repository into a Vercel project.
2. Add the five variables from the table above for **Production**. Set `APP_URL` to the public address of the site.
3. Run `npm run db:migrate` with `DATABASE_URL` pointing at the production database. Deploying does not run migrations.
4. Push to `main`. Vercel builds and deploys it.

The Vercel Hobby plan is for personal, non-commercial use. Usage limits and known risks are in [docs/V1/LAUNCH.md](docs/V1/LAUNCH.md).

## Find your way around

```
src/
  app/(auth)/    sign up, log in, verify, reset
  app/(vault)/   vault, activity, settings
  app/api/       API routes
  components/    shared UI
  lib/crypto/    encryption, runs only in the browser
  lib/auth/      sessions, rate limits, email links
  lib/db/        database schema and client
  proxy.ts       security headers
drizzle/         database migrations
tests/           unit and end-to-end tests
docs/V1/         documents
```

| To learn | Read |
|---|---|
| What the app should do | [PRD](docs/V1/PRD.md) and [requirements](docs/V1/REQUIREMENTS.md) |
| Architecture, database and security | [Design](docs/V1/DESIGN.md) |
| Colors, components and screen text | [UI design](docs/V1/UI_DESIGN.md) |
| How it was built, step by step | [Tasks](docs/V1/TASKS.md) |
| Launch checks and limits | [Launch](docs/V1/LAUNCH.md) |

## Branches

`main` is production and `develop` is development. Make a branch from `develop` for each piece of work and merge it back into `develop`.
