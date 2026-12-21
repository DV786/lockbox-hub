# TODO: Current step

## Step 0.1. Check the UI design against the requirements

### Goal

Make sure `UI_DESIGN.md` covers every screen and UI behavior in `REQUIREMENTS.md`, so a frontend developer can build the UI without asking questions. Fix any gap in `UI_DESIGN.md` only. Do not change the other docs in this step.

### Inputs

- `/home/claude/lockbox-hub/REQUIREMENTS.md` (the checklist)
- `/home/claude/lockbox-hub/UI_DESIGN.md` (the design guide)
- `/home/claude/lockbox-hub/PRD.md` (for scope and copy rules)

### Exact actions

1. Open `REQUIREMENTS.md`. Make a list of every item under sections 1 (Authentication), 3 (Password vault), 4 (Password generator), 5 (Audit log), and 6 (Theme and layout). Skip sections 2, 7, and 8 because they have no screen.
2. For each item on that list, find the section in `UI_DESIGN.md` that covers it. Use this map:
   - Sign up, verify, log in, reset, logout: section 4.1 to 4.5
   - Session timeout setting: section 4.10
   - Vault list, view, add, edit, delete, copy: section 4.6 to 4.8 and section 6.1
   - Generator: section 4.9
   - Audit log events and screen: section 4.11
   - Theme and layout: sections 2, 3, and 4.10
3. Mark each item as one of: covered, missing, or unclear.
4. For each missing or unclear item, add a short sentence to the matching section of `UI_DESIGN.md`. Use the copy style already in the file. Do not add new screens.
5. Check that the copy text for the reset warning matches `PRD.md` section 4.1 (vault is wiped on reset).
6. Check that every color in `UI_DESIGN.md` section 2.1 has a text pair that passes 4.5:1 contrast. If one does not, change only that color value and note the change in the step report.
7. Write a short report at the bottom of this file under "Step 0.1 result". List: items checked, items fixed, colors changed (if any), open questions.
8. Tick item 0.1 in `TASKS.md`.

### Acceptance criteria

- [ ] Every item in REQUIREMENTS.md sections 1, 3, 4, 5, and 6 is mapped to a section of `UI_DESIGN.md`
- [ ] No requirement is left without a screen, component, or behavior
- [ ] Reset warning text matches PRD
- [ ] All text color pairs in section 2.1 meet 4.5:1 contrast in their theme
- [ ] Only `UI_DESIGN.md` and `TASKS.md` changed (plus this file for the report)
- [ ] Open questions are listed, not guessed

### When done

Report the result in this file, then move to step 0.2 (sign-off, which needs the user), or to A1 if the user says to skip sign-off.
