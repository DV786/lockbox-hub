# TODO: Current step

## H2. Theme toggle

### Goal

Dark by default, with a light theme saved per user.

### Inputs

`UI_DESIGN.md` 2, 3.1, 3.3 and 4.10.

### Skills used

- `nextjs-best-practices`: the theme is rendered on the server, and the session is read once per request.

### Exact actions

- [x] Toggle in the top bar, and the Appearance section in Settings with a preview.
- [x] `PUT /api/settings` also takes the theme.
- [x] Unit and end-to-end tests; `DESIGN.md`, `UI_DESIGN.md`.

### Acceptance criteria

- The toggle changes the theme at once and it survives a reload, with no dark flash.
- Settings previews; leaving without saving goes back.
- Log in and reset pages stay dark. A failed save goes back and says so.

### Result report

214 unit tests, lint and typecheck pass. The full end-to-end run (one worker) passed 84 of 85; the failure was a test
that expected the old behaviour: with the check in the signed-in layout, an expired session now gets a real 307
before anything is sent. The test now requires that, and its file passes (4 tests). The light theme was looked at
on desktop and at 320px. The machine restarted once during a run; the leftover test user was deleted.

Not done: the soft card shadow for the light theme (`UI_DESIGN.md` 2). Contrast is checked in H3.

**Next:** commit when asked, then H3.
