# TODO: Current step

## K5. Write a short launch checklist and usage limit check

### Goal

A short record of what is checked, what is not, and how close the app is to the free plan limits.

### Inputs

`TASKS.md` K5, `REQUIREMENTS.md` (free Vercel and Neon plans for about 100 users), current plan pages.

### Skills used

None.

### Exact actions

- [x] Read the current Vercel Hobby and Neon Free limits.
- [x] Measure database size and Vercel usage.
- [x] Write `docs/LAUNCH.md`.

### Acceptance criteria

- Every limit that applies is listed with its source figure; unmeasured values are marked as such.

### Result report

2026-12-24. `docs/LAUNCH.md` written. Neon compute hours were not measured (console not checked). Capacity for 100 users is an estimate, so the `REQUIREMENTS.md` line stays unticked.
