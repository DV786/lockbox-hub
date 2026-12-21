# TODO: Current step

## Step A4. Set up Neon database and connect Drizzle ORM

### Goal

Connect the app to the Neon PostgreSQL database through Drizzle ORM, on the server only, with the credentials kept out of git and out of client code.

### Inputs

- `DESIGN.md` section 1 (Neon, Drizzle) and section 2 (`drizzle.config.ts`, `src/lib/db/schema.ts`, `src/lib/db/client.ts`)
- User choices: Neon serverless driver with the WebSocket pool (needed for transactions in the reset flow). The user created the Neon project and supplied the pooled connection string, which is stored only in `.env.local`.

### Skills used

- `nodejs-backend-patterns` (ideas only): connection pooling, secrets only from environment variables, fail fast when `DATABASE_URL` is missing.
- `senior-architect` (checklist only): compared the three driver options (`neon-serverless` pool, `neon-http`, `pg`) against the transaction need in the reset flow and the Vercel Hobby limits.

### Exact actions

1. Install `drizzle-orm`, `@neondatabase/serverless`, `server-only` (runtime) and `drizzle-kit` (dev).
2. Store `DATABASE_URL` in `.env.local` (git-ignored). Never in chat, code or docs.
3. Add `drizzle.config.ts` (loads `.env.local` through `@next/env`, schema path, `drizzle/` output).
4. Add `src/lib/db/client.ts` (server-only, WebSocket pool, `db` export) and an empty `src/lib/db/schema.ts` placeholder.
5. Check the connection and a transaction with a temporary script, then delete it.
6. Tick A4 in `TASKS.md`. Do not add tables (A5), migrations or `db:*` scripts (A6), or any API route.

### Acceptance criteria

- [x] `.env.local` has `DATABASE_URL` and is ignored by git
- [x] A query against Neon succeeds (PostgreSQL 18.7, database `neondb`)
- [x] A transaction (create, insert, select inside `db.transaction`) succeeds
- [x] `client.ts` imports `server-only`, so a client component cannot import it
- [x] `drizzle-kit` loads `drizzle.config.ts` and reads the schema without errors
- [x] `npm run lint`, `typecheck`, `test` and `build` pass
- [x] No tables, migrations, scripts, API routes, or temporary files left behind

## Step A4 result

**Installed:** `drizzle-orm` 0.45.4, `@neondatabase/serverless` 1.2.2, `server-only` 0.0.1, `drizzle-kit` 0.31.11 (dev).

**Files:** `drizzle.config.ts`, `src/lib/db/client.ts`, `src/lib/db/schema.ts` (placeholder, `export {}`), `package.json`, `package-lock.json`. `.env.local` is not committed.

**Connection:** Neon pooled host, `sslmode=require` and `channel_binding=require` both work with the WebSocket driver. Node 22 has a built-in WebSocket, so the `ws` package is not needed.

**Security notes:**
- The connection string was pasted into the chat to save time. It is therefore in the session transcript. **Reset the `neondb_owner` password in Neon (Branch > Roles) after A6, and update `.env.local`.**
- `client.ts` uses `import "server-only"`.
- The temporary check script printed no secrets and was deleted. `drizzle-kit generate` left an empty `drizzle/` folder, which was removed (migrations are A6).

**Skills used (result):** `nodejs-backend-patterns` confirmed the fail-fast and env-only approach. `senior-architect` backed the driver choice. Neither changed any file.

**Open questions for A6:** `drizzle-kit migrate` may work better with a non-pooled (direct) connection string. Decide in A6.

**Next:** step A5 (write the database schema for all tables in `DESIGN.md` section 3). Not started.
