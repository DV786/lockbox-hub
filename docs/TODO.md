# TODO: Current step

## K1. Create Vercel project linked to the repo (Hobby plan)

### Goal

A Vercel project on the free Hobby plan builds from `DV786/lockbox-hub`, with `main` as production.

### Inputs

`TASKS.md` K1, `DESIGN.md` (hosting: Vercel Hobby, personal use only). The release into `main` is merged (PR 14).

### Skills used

None.

### Exact actions

- [x] Sign in to Vercel with GitHub (the user does this).
- [x] Import the repository; let Vercel reach this repository only.
- [x] Check: Hobby plan, framework Next.js, production branch `main`.

### Acceptance criteria

- The project exists and is linked to the repository. A working build needs the variables set in K2.

### Result report

Done on 2026-12-24.

- Released `develop` into `main` first (PR 14), because `main` held only the README.
- Project `lockbox-hub` on team "dv786's projects" (Hobby), connected to `DV786/lockbox-hub`.
- Production branch `main` (domain `lockbox-hub.vercel.app`), Next.js, root directory `./`.
- The Vercel GitHub app is installed for this repository only. It has read and write access to the code and settings; remove it under GitHub > Settings > Applications.
- Nothing is deployed yet and no environment variables are set (K2). The Neon integration was not added: the database already exists.
- Every push to `main` now deploys to production, and other branches get preview deployments (K2 decides which variables they receive).
