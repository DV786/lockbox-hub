# TODO: Current step

## I3. Keyboard-only walk through every page

### Goal

Every control works with the keyboard, and the focus is never lost.

### Inputs

`UI_DESIGN.md` 7 and 8.

### Skills used

None.

### Exact actions

- [x] Walk every page with Tab, Enter, Space and Escape.
- [x] Fix what the walk finds; `keyboard.spec.ts`; `UI_DESIGN.md`.

### Acceptance criteria

- Controls are reached in order with a visible ring, and no action drops the focus to the top of the page.

### Result report

Tab order and the focus ring were right on every page. Focus was dropped to the top of the page after page changes,
saving, changing the theme and closing a message; all fixed. A first full run had 14 failures: the new focus code
crashed under Playwright's faked clock, which is now handled.

271 unit tests, lint, typecheck and 92 end-to-end tests pass. Not tried with a real screen reader (that is I4).

**Next:** commit when asked, then I4.
