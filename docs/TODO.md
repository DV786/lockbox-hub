# TODO: Current step

## Step A3. Add `.env.example`

### Goal

Add an `.env.example` listing the four environment variables from the README, so a new developer can copy it to `.env.local`. Make sure git tracks `.env.example` but never a real env file.

### Inputs

- `README.md` Installation step 3 (the four variables), `DESIGN.md` section 2 (`.env.example` at the repo root)
- App port is 5000 (so `APP_URL` is `http://localhost:5000`)

### Skills used

- None. This is configuration only. The one relevant idea from `nodejs-backend-patterns` ("never hardcode secrets") is already how this step works.

### Exact actions

1. Create `.env.example` with `DATABASE_URL`, `SESSION_SECRET`, `EMAIL_API_KEY`, `APP_URL`: placeholders and short comments only, no real values.
2. Add `!.env.example` after `.env*` in `.gitignore`.
3. Tick A3 in `TASKS.md`. Do not add Drizzle, a database connection, env validation code, or a `.env.local`.

### Acceptance criteria

- [x] `.env.example` has exactly the 4 variables from the README
- [x] No real secret or key value is in `.env.example`
- [x] `git status` shows `.env.example` as trackable, and `.env` and `.env.local` stay ignored
- [x] `APP_URL` example uses port 5000
- [x] Only `.env.example`, `.gitignore`, `TASKS.md`, `TODO.md`, `test.md` changed

## Step A3 result

**Files:** `.env.example` (new), `.gitignore` (`!.env.example`).

**Variables:**
- `DATABASE_URL`: placeholder Neon string with `sslmode=require`
- `SESSION_SECRET`: empty, with the command to generate one (48 random bytes, base64url)
- `EMAIL_API_KEY`: empty
- `APP_URL`: `http://localhost:5000`

**Checks run:** `git check-ignore` confirms `.env` and `.env.local` are ignored and `.env.example` is not. A scan for key-like strings found none.

**Skills used (result):** none.

**Open questions:** none. The email provider is not fixed (README says "for example Resend"), so the comment is generic.

**Next:** step A4 (set up Neon and connect Drizzle ORM). It needs a Neon connection string from you. Not started.
