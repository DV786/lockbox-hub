# TODO: Current step

## Step A6. Generate and run the first migration

### Goal

Turn the A5 schema into the first SQL migration, keep it in git, and apply it to the Neon database so the six tables exist.

### Inputs

- `src/lib/db/schema.ts` (A5), `drizzle.config.ts` (A4), `.env.local` with `DATABASE_URL`
- `README.md` lists `npm run db:migrate`

### Skills used

- `nodejs-backend-patterns` (ideas only): migrations are versioned files in git, applied by one command, safe to re-run.
- `senior-architect` (checklist only): check the live database against the design, and test the rules inside a transaction that is rolled back so no test data is left.

### Exact actions

1. Add `db:generate` (`drizzle-kit generate`) and `db:migrate` (`drizzle-kit migrate`) to `package.json`.
2. Run `npm run db:generate`. Review the SQL. Keep `drizzle/` in git.
3. Run `npm run db:migrate` against Neon (pooled connection string first; a direct one only if it fails).
4. Check the live database with a temporary script (then delete it): tables, enums, indexes, foreign keys, and the rules, tested in a transaction that is rolled back.
5. Tick A6 in `TASKS.md`. Do not add queries, API routes, or seed data.

### Acceptance criteria

- [x] `npm run db:generate` creates one migration (`drizzle/0000_*.sql`) and its `meta/` files
- [x] `npm run db:migrate` succeeds, and a second run changes nothing (1 migration record)
- [x] Neon `public` has the 6 tables, 3 enums, 6 named indexes and 5 cascade foreign keys
- [x] Rules hold in the live database: lowercase and unique email, defaults, `item_id` history kept, user delete cascades
- [x] The test left no rows behind (0 users, 0 audit rows)
- [x] No secret is in `drizzle/`; no temporary file is left

## Step A6 result

**Files:** `drizzle/0000_volatile_tyrannus.sql`, `drizzle/meta/_journal.json`, `drizzle/meta/0000_snapshot.json`, `package.json` (2 scripts).

**Connection:** the pooled Neon string worked for the migration, so no direct string was needed. Drizzle keeps its record in the separate `drizzle` schema (`drizzle.__drizzle_migrations`), so `public` holds only the 6 app tables.

**Live checks (all passed):** 6 tables, enums `audit_event_type`, `session_timeout`, `theme`, 6 indexes, 5 cascade foreign keys. Inside a rolled-back transaction: new user defaults to `1d` and `dark`; an uppercase email and a duplicate email are rejected; vault item `version` defaults to 1; the audit row survives an item delete; deleting a user removes their sessions and audit rows.

**Skills used (result):** both were checklists. They did not change any file.

**Reminder (security):** the Neon password was pasted into the chat during A4. Reset the `neondb_owner` password in Neon (Branch > Roles) and update `.env.local`. Migrations are done, so this is now a good time. After the reset, run `npm run db:migrate` once to confirm it still connects (it will change nothing).

**Open questions:** none.

**Next:** step A7 (security headers and a basic middleware file). Not started. That is the last step of Phase A.
