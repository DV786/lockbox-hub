# TODO: Current step

## K2. Set environment variables on Vercel

### Goal

The five variables the app reads are set on the Vercel project, for Production only.

### Inputs

`TASKS.md` K2, `.env.example`, the project from K1.

### Decision

Production shares the Neon database with local development and the end-to-end tests (user's choice, 2026-12-24). Test runs create and delete rows next to real accounts.

### Skills used

None.

### Exact actions

- [x] Add in Vercel, Production only, marked Sensitive where Vercel offers it (the user types the values):
  - [x] `DATABASE_URL`: the same Neon database as local development.
  - [x] `SESSION_SECRET`: a new random value, not the local one.
  - [x] `GMAIL_USER`
  - [x] `GMAIL_APP_PASSWORD`
  - [x] `APP_URL`: `https://lockbox-hub.vercel.app`

### Acceptance criteria

- All five names are listed for Production. No value is in the repository, the chat or a log.

### Result report

2026-12-24.

- All five variables are saved on `lockbox-hub` as Secret, Production only. The user typed the four secret or account values.
- Nothing has been deployed yet.
