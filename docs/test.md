# Test: K3. Production migrations

- [x] **1.** Hashes of the files in `drizzle/` against `drizzle.__drizzle_migrations`. Expected: 2 files, 2 applied, all matched.
- [x] **2.** Columns and indexes against `drizzle/meta/0001_snapshot.json`. Expected: none missing.
- [x] **3.** `npm run db:migrate`. Expected: succeeds.
