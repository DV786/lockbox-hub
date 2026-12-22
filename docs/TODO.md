# TODO: Current step

## F2. Reset page

### Goal

The emailed link opens a page that warns about the vault and takes a new master password.

### Inputs

- `TASKS.md` F2; `UI_DESIGN.md` 4.5; `DESIGN.md` 4.6.
- Decisions: the checkbox is the confirmation (no dialog); after a reset go to log in with "Your master password was
  reset. Log in with your new one."; a dead link is reported when the page opens.

### Skills used

- `nextjs-best-practices`: the link is checked in a Server Component; only the form is client code.
- `senior-fullstack`: the form's request is the contract F3 implements.

### Exact actions

- [x] `UI_DESIGN.md` and `DESIGN.md`: the decisions and the request contract.
- [x] Key building shared by sign up and reset.
- [x] `/reset/[token]` page and form.
- [x] Tests (the confirm API is faked until F3).

### Acceptance criteria

- A used, expired or unknown link shows "This reset link is no longer valid. Request a new one."
- The master password never leaves the browser. Opening the page does not use up the link.

### Out of this step

The confirm API (F3): until then, submitting shows the general error.

### Result report

All of docs/test.md passed: 184 unit tests, 67 end-to-end tests (three runs), lint, typecheck, build, 320px checked by
screenshot, no test user left. Submitting cannot succeed until F3.

**Next:** commit when asked, then F3 (the confirm API).
