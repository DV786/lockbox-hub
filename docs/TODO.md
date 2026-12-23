# TODO: Current step

## I2. Tablet and desktop layout

### Goal

List and detail side by side on desktop; one comfortable column on tablet.

### Inputs

`UI_DESIGN.md` 2.4 and 4.6. Decision: tablet is a centred column, 600px at most.

### Skills used

None: layout classes on existing components.

### Exact actions

- [x] Look at every signed-in page at 768, 1024 and 1280px.
- [x] Desktop: the list scrolls on its own. Tablet: the column and taller rows.
- [x] `wide.spec.ts`; `UI_DESIGN.md`.

### Acceptance criteria

- Choosing the last of many logins shows it without losing the place in the list.

### Result report

Desktop already had the two panes; choosing a login far down the list jumped the page to the top and lost the
place in the list. The list now scrolls on its own. Tablet is a centred 600px column with 64px rows. No sideways
scrolling at 768, 1024 or 1280px. Activity and Settings were left as they are.

271 unit tests, lint, typecheck and 90 end-to-end tests pass. The vault was looked at at 1280px and 900px.

**Next:** commit when asked, then I3, the keyboard walk.
