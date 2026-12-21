# TODO: Current step

## Step A5. Write the database schema

### Goal

Define all six tables from `DESIGN.md` section 3 as Drizzle tables in `src/lib/db/schema.ts`, with the keys, indexes and defaults the design needs. The database itself is not changed in this step (the first migration is A6).

### Inputs

- `DESIGN.md` section 3 (tables, columns, notes) and section 4 (what each column holds)
- User choice: `audit_logs.item_id` is a plain uuid with no foreign key (items are hard-deleted, the history stays)

### Skills used

- `senior-architect` (checklist only): key, index and on-delete decisions, written down below.
- `nodejs-backend-patterns` (ideas only): index the columns used to look up a user's rows, and keep ownership (`user_id`) on every user-owned table.

### Exact actions

1. Write `users`, `sessions`, `vault_items`, `password_reset_tokens`, `email_verification_tokens`, `audit_logs`, and the three enums (`session_timeout`, `theme`, `audit_event_type`) in `src/lib/db/schema.ts`.
2. Add `tests/unit/schema.test.ts` that checks the tables, key columns, cascades, unique token hashes, and the `item_id` choice.
3. Generate the SQL once to read it, then delete it (migrations are A6). Confirm Neon still has no tables.
4. Tick A5 in `TASKS.md`. Do not run a migration, add `db:*` scripts, or add queries or API routes.

### Acceptance criteria

- [x] All 6 tables and 3 enums match `DESIGN.md` section 3
- [x] Child tables reference `users` with `on delete cascade`; `audit_logs.item_id` has no foreign key
- [x] Token hashes (sessions, reset, verification) and `users.email` are unique; email must be lowercase (database check)
- [x] No plain password, master key or vault key column exists
- [x] The generated SQL is valid and reviewed; `drizzle/` is deleted afterwards
- [x] Neon has 0 tables in `public` (nothing applied)
- [x] `npm test`, `lint`, `typecheck` pass

## Step A5 result

**File:** `src/lib/db/schema.ts` (6 tables, 3 enums). New test: `tests/unit/schema.test.ts` (7 tests).

**Decisions that the design left open:**
- `timestamp` columns are `timestamptz`.
- `users.email` has a database check `email = lower(email)` besides the unique rule.
- `token_hash` is unique on sessions, reset tokens and verification tokens (lookups go by hash).
- Indexes: `user_id` on `sessions`, `vault_items` and both token tables; `audit_logs` on `created_at` (design) and on `(user_id, created_at)` for the activity page.
- `ip_address` and `user_agent` are nullable (they may be unknown).
- `audit_logs.user_id` is nullable (unknown email) with `on delete cascade`.
- `password_reset_tokens` and `email_verification_tokens` have only the columns listed in the design (no `created_at`). `expires_at` is set by the app (30 minutes and 24 hours).
- `bytea` columns are typed as Node `Buffer`.
- `updated_at` uses `$onUpdate`, which Drizzle applies in app code, not as a database trigger.

**Not in A5 (per the design):** rate limit counters. Step D8 decides where they live.

**Note:** Vitest prints a warning about its config being loaded as CommonJS (from A2). It is harmless. A later step can rename the file to `vitest.config.mts`.

**Skills used (result):** both were checklists. They did not change any file.

**Open questions:** none.

**Next:** step A6 (generate and run the first migration). It writes to your Neon database and adds `db:generate` and `db:migrate` scripts. Not started.
