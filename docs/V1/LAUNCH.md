# Launch checklist and usage limits

Checked on 2026-12-24. Live site: https://lockbox-hub.vercel.app

## Done

- [x] `main` deployed to production; Vercel builds every push to `main`.
- [x] The five environment variables are set, as secrets, for Production only.
- [x] Database schema matches `drizzle/`.
- [x] Security headers live: nonce CSP, HSTS, frame, sniff and referrer protection.
- [x] Smoke test: sign up, verify by email, log in, save, copy, log out.

## Check before inviting others

- [ ] Sign up and log in on a real phone.
- [ ] Try the main screens with a screen reader.
- [ ] Run a password reset on the live site (it wipes that account's vault).
- [ ] Look at this month's compute hours in the Neon console.

## Accepted risks

- Production shares the database with local development and the end-to-end tests.
- Neon Free restores only up to the last 6 hours, and there is no other backup. Vault export is out of scope for v1.
- Verification and reset tokens appear in Vercel's request logs (account owner only).
- Expired sessions and old activity rows are never deleted.

## Free plan limits (about 100 users)

| Resource | Free limit | Used so far | Outlook |
|---|---|---|---|
| Vercel function invocations | 1,000,000 per 30 days | 139 | Fine |
| Vercel active CPU | 4 hours per 30 days | 6 seconds | Watch: log in runs Argon2 on the server |
| Vercel data transfer | 100 GB per 30 days | 1.4 MB | Fine |
| Neon storage | 1 GB per project | 8.8 MB | Fine |
| Neon compute | 100 CU-hours per project | not checked | Tightest: see below |
| Neon network transfer | 5 GB | not checked | Fine for this data size |
| Gmail sending | daily cap, number not published on the help page | a few | Fine unless many sign up in one day |

Estimates, not measurements:

- At 40 requests per user per day, 100 users make about 120,000 requests a month and use about 1.4 CPU-hours (from a small sample of 43 ms per request).
- At 0.25 CU, 100 CU-hours is 400 hours awake. The database sleeps after 5 idle minutes, but use spread over more than about 13 hours a day would pass the limit. Test runs count too.

Hobby is for personal, non-commercial use. Re-check both plans monthly: [Vercel Hobby](https://vercel.com/docs/plans/hobby), [Neon plans](https://neon.com/docs/introduction/plans).

Regions are close together: Vercel functions run in `iad1` (Virginia), Neon in `us-east-2` (Ohio).
