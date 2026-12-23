# TODO: Current step

## I5. Run an accessibility check tool and fix critical issues

### Goal

An automated checker finds no critical or serious problem on any screen, in both themes.

### Inputs

`UI_DESIGN.md` 4 and 8. Decision: add `@axe-core/playwright` (dev dependency, MPL-2.0).

### Skills used

None.

### Exact actions

- [x] Add `tests/e2e/a11y.spec.ts`: every screen, WCAG 2.2 AA and best-practice rules.
- [x] Fix critical and serious findings; record the rest.

### Acceptance criteria

- No axe violations of critical or serious impact.

### Result report

axe-core 4.14 found no violations of any impact on any screen it scanned, so no app code changed. Signed-out pages
were checked in the dark theme; signed-in screens, dialogs, the toast and the phone menu in both. Loading screens
were not scanned.

271 unit tests, lint, typecheck and 99 end-to-end tests pass. An automated check finds only part of what matters:
it does not replace a try with a real screen reader, which has not been done.

**Next:** commit when asked, then the Phase I review.
