# TODO: Current step

## I4. Focus styles, labels and error announcements

### Goal

Every control has a name, every error is tied to its field and announced, and the focus ring shows.

### Inputs

`UI_DESIGN.md` 2.4 and 8. Decision: error screens get a heading only screen readers hear.

### Skills used

None.

### Exact actions

- [x] Check focus styles, labels, headings, titles and errors.
- [x] Fix the gaps; `labels.spec.ts`; `UI_DESIGN.md` 4.13.

### Acceptance criteria

- One `h1` per page, headings in order, field errors linked and announced.

### Result report

Focus styles, field labels and page titles were in order. Fixed: the generator's "keep one option" message was not
tied to its checkbox; error screens had no `h1`; with an empty vault on desktop an `h2` came before the add form's
`h1`.

271 unit tests, lint and typecheck pass. The full end-to-end run passed 93 of 94; the failure was wrong wording in
the new test, and that file then passed (2 tests). Not tried with a real screen reader. Loading spinners are not
reliably announced, as they appear together with their text.

**Next:** commit when asked, then I5.
