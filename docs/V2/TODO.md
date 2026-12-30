# TODO: Phase M, design tokens and shared components

## Goal
The approved V2 colours, fonts, controls and icons (PRD 3; D1, D5, D8). No layout changes: those are phase N.

## Inputs
[PRD.md](PRD.md) 3, [TASKS.md](TASKS.md), [UI_DESIGN.md](../V1/UI_DESIGN.md), the approved design canvas.

## Skills used
`code-reviewer`: review of the finished diff.

## Actions
1. M1: update UI_DESIGN.md.
2. M2: new colour tokens in both themes, Geist and Geist Mono, contrast test.
3. M3: checkbox, radio and slider styles.
4. M4: line icons instead of text characters.

## Acceptance criteria
- Lint, typecheck, unit and end-to-end tests pass.
- Every text pair is at least 4.5:1 and every control edge at least 3:1.
- Checkboxes, radios and the slider work by mouse and keyboard, with a visible focus ring.
- No text character is used as an icon.

## Result
Done, not committed. Lint, typecheck, build and 331 unit tests pass. End-to-end in visible Edge: 105 passed and 6 failed on the old background colours; the two files were updated and pass (8 of 8). Light `--success` is #046C4E, a little darker than planned, for contrast on the selected row. `--digit` and `--symbol` are defined; phase N uses them. `code-reviewer`: no bugs found.
