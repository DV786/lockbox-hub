# TODO: Current step

## D8. Rate limit

### Goal

Log in, sign up and resend verification refuse too many requests with 429 and "Too many attempts. Try again in a
few minutes."

### Inputs

- `DESIGN.md` 3 (notes) and 4.7; `UI_DESIGN.md` 4.3.
- Decisions: counters in a database table. Balanced limits, per fixed window: log in 5 per email and 20 per IP in
  15 minutes; sign up 5 per IP in 1 hour; resend 3 per email and 10 per IP in 1 hour.

### Skills used

- `nodejs-backend-patterns`: ideas only (one atomic upsert per count, fail closed).
- `senior-architect`: table instead of memory, because Vercel instances do not share memory.
- `code-reviewer`: security-sensitive step.

### Exact actions

- [x] `rate_limits` table and migration; run it on the dev database.
- [x] Limiter in `src/lib/auth/`; apply it to the three routes.
- [x] Message on the sign up and resend forms; copy in `UI_DESIGN.md`; table in `DESIGN.md`.
- [x] Unit, end-to-end and live database checks.

### Acceptance criteria

- The request after the limit gets 429 with `Retry-After`, before any password hashing.
- Counting is atomic. A new window starts the count again. A successful log in clears that email's count.
- No email or IP address is stored in the table.

### Not in this step

Reset endpoints (F, which must use the limiter), route protection (D9).

### Result report

All of docs/test.md passed: 109 unit and 27 end-to-end tests, lint, typecheck, the migration on the dev database, and
live checks of every limit (test rows deleted).

`code-reviewer` self-check: no defect found. Known trade-offs: anyone who knows an email can block its log in for up
to 15 minutes; a fixed window allows up to twice the limit around its edge; `login/params` and `verify` are not
limited. The production database needs migration 0001 (K3).

**Next:** commit when asked, then D9 (route protection).
