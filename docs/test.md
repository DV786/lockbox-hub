# Test: Step A5 (database schema)

Run these checks after step A5. Tick a box when the result matches "Expected". Run commands from the repo root. Do not print `DATABASE_URL`.

## A. Scope

- [x] **A1.** `grep -nE "A5\.|A6\." docs/TASKS.md` Expected: A5 is `[x]`; A6 is `[ ]`.
- [x] **A2.** `git status --short` Expected: `src/lib/db/schema.ts`, `tests/unit/schema.test.ts`, `docs/` only. No `drizzle/` folder, no `tmp-*` file, no `package.json` change.

## B. Schema file

- [x] **B1.** `grep -c "pgTable(" src/lib/db/schema.ts` Expected: 6.
- [x] **B2.** `grep -c "pgEnum(" src/lib/db/schema.ts` Expected: 3.
- [x] **B3.** `grep -niE '"(password|master_key|vault_key)"' src/lib/db/schema.ts` Expected: no output (only `auth_hash`, `wrapped_vault_key`, `encrypted_payload` exist).
- [x] **B4.** Open `schema.ts` and compare with `DESIGN.md` section 3. Expected: every column in the design is present with the same name; `audit_logs.item_id` has no `.references(`.

## C. Unit tests

- [x] **C1.** `npm test` Expected: 7 tests pass in `tests/unit/schema.test.ts`.

## D. Generated SQL (read only)

- [x] **D1.** `npx drizzle-kit generate` Expected: "6 tables", with `users` 11 columns, `audit_logs` 7 columns and 2 indexes.
- [x] **D2.** `grep -o "ON DELETE cascade" drizzle/*.sql | wc -l` Expected: 5 (sessions, vault_items, both token tables, audit_logs).
- [x] **D3.** `grep -o "UNIQUE(" drizzle/*.sql | wc -l` Expected: 4 (email and the three token hashes).
- [x] **D4.** `grep -n "users_email_lowercase" drizzle/*.sql` Expected: the `CHECK` line is present.
- [x] **D5.** Delete the generated folder: `rm -rf drizzle`. Expected: no `drizzle/` folder (migrations are A6).

## E. Database untouched

- [x] **E1.** Run a temporary script (`node --env-file=.env.local`) that counts tables in the `public` schema through `information_schema.tables`. Expected: 0. Delete the script after.

## F. Not broken

- [x] **F1.** `npm run lint`, `npm run typecheck` Expected: no errors.
- [x] **F2.** `npm run build` Expected: succeeds.

## G. Not included

- [x] **G1.** No migration run, no `db:*` scripts in `package.json`, no queries, no API routes.
