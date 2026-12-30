# TODO: Phase N, screens

## Goal
The approved design on every screen (PRD 3; D2, D3, D4, D6, D7 and the signature).

## Inputs
[PRD.md](PRD.md) 3, [TASKS.md](TASKS.md), [UI_DESIGN.md](../V1/UI_DESIGN.md), the approved design canvas.

## Skills used
`code-reviewer`: review of the finished diff.

## Actions
1. N1: top bar.
2. N2: vault list, detail rows, empty pane.
3. N3: add and edit, generator, password colouring.
4. N4: settings, activity, account headings, dialogs.

## Acceptance criteria
- Lint, typecheck, unit and end-to-end tests pass.
- One filled primary button per screen.
- Top bar and pages share one width and left edge.
- Works at 320px and with twice the text size.

## Result
Done, not committed. Lint, typecheck and 331 unit tests pass; all 111 end-to-end tests pass in visible Edge with scrollbars hidden. Three tests changed for the new layout (short website in the list, Edit at its own width, copy button beside the username). `code-reviewer`: one gap fixed (letters like "é" were coloured as symbols).

Differs from the design: the theme button comes after "Log out", and the phone add form has no "Back to vault" (Cancel does that and keeps the unsaved-changes question).
