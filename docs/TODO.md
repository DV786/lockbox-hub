# TODO: Current step

## E4. Generate button on the password field

### Goal

The add login form can make a strong password and put it in the password field.

### Inputs

- `TASKS.md` E4; `UI_DESIGN.md` 4.9, 5 and 7; `src/lib/generator/password.ts`.
- Decisions: strength is Weak (under 60 bits), Strong, or Very strong (100 bits or more). Copy clears the
  clipboard after 30 seconds, or when the tab is focused again, even if it cannot be read.

### Skills used

- `nextjs-best-practices`: client components only where the browser is needed.
- `senior-fullstack`: none of the server changes; form and generator together.

### Exact actions

- [x] `UI_DESIGN.md`: strength rule and labels.
- [x] Strength helper, clipboard helper, `PasswordGenerator`, `CopyButton`, Generate button.
- [x] Unit and end-to-end tests.

### Acceptance criteria

- Panel parts, limits and texts as in `UI_DESIGN.md` 4.9; show/hide still works.
- "Use this password" fills the field, so Save can be used.
- The password is never sent to the server by the panel.

### Result report

All of docs/test.md passed: 169 unit tests, 45 end-to-end tests, lint, typecheck, build, both widths checked by
screenshot, no test user left. At 320px the two panel buttons overflowed; they now stack.

Limit: a copied password stays on the clipboard if the tab is reloaded or closed within 30 seconds, or if a session
timeout happens while the tab is in the background. The clipboard helper is ready for E8.

**Next:** commit when asked, then E5 (view item page).
