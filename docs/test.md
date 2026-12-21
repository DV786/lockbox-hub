# Test: Step A4 (Neon database and Drizzle ORM)

Run these checks after step A4. Tick a box when the result matches "Expected". Run commands from the repo root. Do not print or paste `DATABASE_URL`.

## A. Scope

- [x] **A1.** `grep -nE "A4\.|A5\." docs/TASKS.md` Expected: A4 is `[x]`; A5 is `[ ]`.
- [x] **A2.** `git status --short` Expected: `package.json`, `package-lock.json`, `drizzle.config.ts`, `src/lib/`, `docs/` only. No `.env.local`, no `drizzle/` folder, no `tmp-*` file.

## B. Secrets

- [x] **B1.** `git check-ignore .env.local` Expected: prints `.env.local`.
- [x] **B2.** `grep -c "DATABASE_URL=" .env.local` Expected: 1.
- [x] **B3.** `git grep -n "npg_\|neon.tech" -- . ":!docs"` Expected: no output (no connection string or password in tracked files).
- [x] **B4.** `git grep -n "neon.tech\|npg_" -- docs ":!docs/test.md"` Expected: no output (test.md itself holds the pattern).

## C. Connection

- [x] **C1.** Create `tmp-db-check.mjs` that opens a `Pool` from `@neondatabase/serverless`, runs `select 1`, then run `node --env-file=.env.local tmp-db-check.mjs`. Expected: query succeeds. Delete the file after.
- [x] **C2.** In the same temporary script, run a `db.transaction` that creates a temp table, inserts a row and counts it. Expected: count is 1.

## D. Code

- [x] **D1.** `grep -n "server-only" src/lib/db/client.ts` Expected: the import is present.
- [x] **D2.** `npx drizzle-kit generate` Expected: reads the config, "No schema changes". Then delete the `drizzle/` folder it creates (migrations are A6).
- [x] **D3.** Temporarily add `"use client"; import "@/lib/db/client";` to a new file `src/app/tmp/page.tsx`, run `npm run build`. Expected: the build fails with a server-only error. Delete the file after.

## E. Not broken

- [x] **E1.** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` Expected: all pass.

## F. Not included

- [x] **F1.** No tables, migrations, `db:*` scripts or API routes exist yet.
