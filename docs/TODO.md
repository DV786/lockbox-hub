# TODO: Current step

## E8. Copy buttons

### Goal

The login details can copy the username and the password, and the clipboard is cleared afterwards.

### Inputs

- `TASKS.md` E8; `UI_DESIGN.md` 4.7, 5 and 7; `DESIGN.md` 4.4.

### Skills used

- `nextjs-best-practices`: no new client boundary; the details are already a client component.

### Exact actions

- [x] `CopyButton` for username and password on the details.
- [x] End-to-end tests.

### Acceptance criteria

- Toasts "Username copied." and "Password copied. It will be cleared from your clipboard in 30 seconds."
- Each copy is cleared after 30 seconds (`UI_DESIGN.md` 7). The password is never put in a toast.
- Copying the password does not need it to be shown.

### Out of this step

Logging "password copied" (G3).

### Result report

All of docs/test.md passed: 178 unit tests, 58 end-to-end tests (three runs), lint, typecheck, build, both widths
checked by screenshot, no test user left.

Both copies are cleared after 30 seconds. Copying is not logged yet (G3). The end-to-end run time varies between 70
and 110 seconds; the cause was not found.

**Next:** commit when asked, then the Phase E review and pull request.
