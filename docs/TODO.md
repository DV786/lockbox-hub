# TODO: Current step

## H3. Check both themes for contrast

### Goal

Text and controls meet WCAG 2.2 AA in dark and light.

### Inputs

`UI_DESIGN.md` 2 and 8; `globals.css`.

### Skills used

None: a measurement of the existing colours.

### Exact actions

- [x] A test measures every pairing the app uses, from the stylesheet.
- [x] Fix what fails; add the light theme's card shadow left from H2.

### Acceptance criteria

- Text pairs at least 4.5:1, control edges and focus ring at least 3:1, in both themes.

### Result report

The light theme's placeholder text was 3.3:1; it now uses `--text-muted`. All other measured pairs pass. In dark,
`--primary` on `--surface` is 2.8:1: it is the fill of a checked box, whose white tick (over 6:1) is what shows the
state, so the colour is unchanged. Cards have the light theme's soft shadow and dialogs a shadow.

271 unit tests, lint, typecheck and the three `theme` end-to-end tests (port 5000) pass. The full end-to-end suite
was not run.

**Next:** commit when asked, then review Phase H, run the full suite and open its pull request.
