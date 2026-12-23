# TODO: Current step

## I1. Phone layout for all pages

### Goal

Every page works on a phone, 320px wide and up.

### Inputs

`UI_DESIGN.md` 3.2, 4.6, 4.7 and 8.

### Skills used

None: layout classes on existing components.

### Exact actions

- [x] Measure every page at 320px, with long values and 200% text.
- [x] Floating Add login button on phones, with messages above it.
- [x] Fix what the measuring finds; `phone.spec.ts`.

### Acceptance criteria

- No sideways scrolling, also with double-size text; targets at least 44px.

### Result report

Measured signed-out and signed-in pages at 320px: no sideways scrolling or small targets at normal text size.
Fixed: the floating Add login button was missing; a long username was squeezed beside its copy button; the add and
edit forms scrolled sideways at 200% text. 271 unit tests, lint, typecheck and 88 end-to-end tests pass. The list
and a login were looked at afterwards. Not checked on a real phone.

**Next:** commit when asked, then I2, tablet and desktop.
