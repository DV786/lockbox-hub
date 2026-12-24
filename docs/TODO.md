# TODO: Current step

## K3. Run migrations on Neon production database

### Goal

The production database has the schema in `drizzle/`.

### Inputs

`TASKS.md` K3, `drizzle/`, the database in `.env.local` (production shares it, see K2).

### Skills used

None.

### Exact actions

- [x] Compare the migration files with the ones the database has applied.
- [x] Compare tables, columns and indexes with the latest snapshot.
- [x] Run `npm run db:migrate`.

### Acceptance criteria

- Every migration is applied and no column or index is missing.

### Result report

2026-12-24.

- Both migrations were already applied; `npm run db:migrate` succeeded and had nothing to add.
- 46 columns expected and found, none missing or extra. All 6 indexes present.
- The database has no user accounts.
- This checks the database in `.env.local`. That the Vercel `DATABASE_URL` points to the same one is confirmed by the K4 smoke test.
