# TODO: keyboard and focus test (follow-up to K)

## Goal
Prove the two open requirements: every screen is usable with the keyboard only, and focus is always visible.

## Inputs
`docs/V1/UI_DESIGN.md` 8, `docs/V1/REQUIREMENTS.md` 6, `tests/e2e/a11y.spec.ts` (screen list).

## Skills used
None: a test only, no app, API or design change.

## Actions
1. Add `tests/e2e/keyboard-all.spec.ts`: Tab through each screen and dialog, check every control is reached and ringed.
2. Break the focus ring on purpose to see the test fail, then restore it.
3. Tick the two requirements.

## Acceptance criteria
- Every screen passes in Edge.
- The test fails when the focus ring is removed.

## Result
Both met: 4 new tests passed; with `outline: none` the signed-out screens failed as expected. No app change. Not covered: whether a ring is clipped or hidden by another element.
