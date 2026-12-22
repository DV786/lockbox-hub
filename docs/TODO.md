# TODO: Current step

## Phase D review fix

### Goal

The sign up and resend forms and the server accept the same email addresses.

### Inputs

Phase D review findings (low: email mismatch; medium: address squatting, moved to Phase F as F5).

### Skills used

- `code-reviewer`: the findings.

### Exact actions

- [x] One rule in `src/lib/validation/email.ts`, used by both forms and the server.
- [x] Add F5 to `TASKS.md`.
- [x] Tests and a browser check.

### Acceptance criteria

- `a&b@example.com` is accepted by form and server.
- Characters that could redirect the email (`, ; < >`) are refused by both.

### Result report

Done: 135 unit and 30 end-to-end tests, lint, typecheck and build pass, and the field behaves as expected in the browser.
Non-English letters before the `@` (such as `jöhn@`) are still refused by the browser's own email field.

**Next:** commit when asked, then the Phase D pull request.
