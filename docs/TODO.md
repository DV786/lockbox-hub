# TODO: Current step

## F1. Reset request and email

### Goal

A user who forgot the master password can ask for a reset link by email.

### Inputs

- `TASKS.md` F1 and F5; `UI_DESIGN.md` 4.4; `DESIGN.md` 4.6 and 4.7.
- Decisions: F1 includes the "Forgot master password?" page; the email warns that the logins will be deleted; 5
  requests per email and 20 per IP in 1 hour; only the newest link works. Unverified accounts get a link too (F5).

### Skills used

- `senior-fullstack`: page, API and database together.
- `nodejs-backend-patterns`: ideas only (transaction, fixed error messages).

### Exact actions

- [x] `UI_DESIGN.md`: email text. `DESIGN.md`: limits and newest link only.
- [x] `POST /api/auth/reset`, the token and the email.
- [x] `/reset` page.
- [x] Tests. Browser tests never send real email.

### Acceptance criteria

- The reply is the same for any email, and is sent before the lookup.
- An account gets a link that expires in 30 minutes; only the token's hash is stored.

### Out of this step

The page the link opens (F2). Until then the link shows "Page not found".

### Result report

Built. 184 unit and 63 browser tests (three runs), lint, typecheck and build pass, no test user left. Browser tests
now run with empty Gmail settings, so they cannot send real email.

A real reset email arrived when tried by hand.

**Next:** commit when asked, then F2 (the page the link opens).
