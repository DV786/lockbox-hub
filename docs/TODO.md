# TODO: Current step

## Step 0.4. Design owner sign-off

### Goal

Get the design owner's decision on the colors, the name, and the open points in `UI_DESIGN.md` section 10, so frontend work can start with no open design questions.

### Inputs

- `UI_DESIGN.md` section 2.1 (colors) and section 10 (open design points)
- The user, who is the design owner for v1

### Exact actions

1. Ask the user about each open point, one at a time: accent color, name and logo, icon set.
2. Record each answer in `UI_DESIGN.md` section 10. If a color changes, check contrast in both themes first.
3. Tick 0.4 in `TASKS.md`. Do not change other docs.

### Acceptance criteria

- [x] Accent color is confirmed or changed (with contrast check)
- [x] Name and logo are confirmed or changed
- [x] Icon set is chosen
- [x] `UI_DESIGN.md` section 10 has no open points left
- [x] Only `UI_DESIGN.md`, `TASKS.md`, `TODO.md`, `test.md` changed

## Step 0.4 result

**Sign-off (user, 2026-12-21):**
1. Accent color `#4F46E5` and the whole palette in section 2.1 are final. White text on the accent measures 6.29:1.
2. Name is "Lockbox Hub", shown as text with a lock icon. No logo file in v1.
3. Icon set is Lucide (open source). The lock icon is Lucide "lock".

**Colors changed:** none.

**Open questions:** none.

**Next:** step 0.5 (turn the section 2 tokens into the project theme file). TASKS.md says this is done in step A1 or the first UI step, so it waits for the project to exist.
