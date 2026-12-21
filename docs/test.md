# Test: Step A6 (first migration)

Run these checks after step A6. Tick a box when the result matches "Expected". Run commands from the repo root. Do not print `DATABASE_URL`.

## A. Scope

- [x] **A1.** `grep -nE "A6\.|A7\." docs/TASKS.md` Expected: A6 is `[x]`; A7 is `[ ]`.
- [x] **A2.** `git status --short` Expected: `package.json`, `drizzle/`, `docs/` only. No `tmp-*` file, no `.env.local`, no `src/` change.

## B. Scripts and files

- [x] **B1.** `grep -E "db:(generate|migrate)" package.json` Expected: both scripts, running `drizzle-kit generate` and `drizzle-kit migrate`.
- [x] **B2.** `ls drizzle drizzle/meta` Expected: one `0000_*.sql`, plus `_journal.json` and `0000_snapshot.json`.
- [x] **B3.** `git check-ignore drizzle` Expected: no output (the folder is tracked).
- [x] **B4.** `grep -c "CREATE TABLE" drizzle/0000_*.sql` Expected: 6.
- [x] **B5.** `grep -rn "npg_\|neon.tech\|postgres://\|postgresql://" drizzle` Expected: no output.

## C. Live database

Use one temporary script (`node --env-file=.env.local tmp-db-check.mjs`, delete it after).

- [x] **C1.** Tables in `public` Expected: `audit_logs`, `email_verification_tokens`, `password_reset_tokens`, `sessions`, `users`, `vault_items`.
- [x] **C2.** Enums Expected: `audit_event_type` (4 values), `session_timeout` (`1h`, `1d`), `theme` (`dark`, `light`).
- [x] **C3.** Indexes ending in `_idx` Expected: 6. Foreign keys with `CASCADE` delete Expected: 5.
- [x] **C4.** `select count(*) from drizzle.__drizzle_migrations` Expected: 1.
- [x] **C5.** `npm run db:migrate` a second time Expected: succeeds, and C4 is still 1.

## D. Rules (inside `begin` ... `rollback`)

- [x] **D1.** Insert a user with only the required columns. Expected: `session_timeout` is `1d` and `theme` is `dark`.
- [x] **D2.** Insert an email with capital letters. Expected: rejected by `users_email_lowercase`.
- [x] **D3.** Insert the same email twice. Expected: rejected (unique).
- [x] **D4.** Insert a vault item, an audit row with its `item_id`, then delete the item. Expected: the audit row is still there.
- [x] **D5.** Delete the user. Expected: their sessions and audit rows are gone.
- [x] **D6.** After `rollback`, count rows in `users` and `audit_logs`. Expected: 0 and 0.

## E. Not broken

- [x] **E1.** `npm run lint`, `npm run typecheck`, `npm test` Expected: all pass (7 tests).
- [x] **E2.** `npm run build` Expected: succeeds.

## F. Not included

- [x] **F1.** No queries, API routes, seed data or middleware exist yet.
