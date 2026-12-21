# Test: Step A3 (`.env.example`)

Run these checks after step A3. Tick a box when the result matches "Expected". Run commands from the repo root.

## A. Scope

- [x] **A1.** `grep -nE "A3\.|A4\." docs/TASKS.md` Expected: A3 is `[x]`; A4 is `[ ]`.
- [x] **A2.** `git status --short` Expected: `.env.example`, `.gitignore`, `docs/` files only. No `.env.local`, no `drizzle`, no `src/lib`.

## B. `.env.example`

- [x] **B1.** `grep -E "^[A-Z_]+=" .env.example | cut -d= -f1` Expected: exactly `DATABASE_URL`, `SESSION_SECRET`, `EMAIL_API_KEY`, `APP_URL`.
- [x] **B2.** These match the list in `README.md` Installation step 3.
- [x] **B3.** `grep -n "APP_URL" .env.example` Expected: `http://localhost:5000`.
- [x] **B4.** Read the file. Expected: no real password, key or secret; `SESSION_SECRET` and `EMAIL_API_KEY` are empty.

## C. Git ignore rules

- [x] **C1.** `git check-ignore .env.example` Expected: prints nothing (not ignored).
- [x] **C2.** `touch .env .env.local && git check-ignore .env .env.local; rm .env .env.local` Expected: both names are printed (ignored).
- [x] **C3.** `git status --short` after C2 Expected: no `.env` or `.env.local` listed.

## D. Not broken

- [x] **D1.** `npm run lint`, `npm run typecheck`, `npm test` Expected: all pass.

## E. Not included

- [x] **E1.** No Drizzle, database client, env validation code, or `.env.local` exists yet.
