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

## Step 0.1 result

**Items checked:** all items in REQUIREMENTS.md sections 1 (13), 3 (9), 4 (7), 5 (6), and 6 (9). Sections 2, 7, and 8 skipped (no screen).

**Coverage:**
- Section 1: sign up 4.1; verify 4.2; log in and generic error 4.3; reset request 4.4; reset page, warning, wipe, expired or used link 4.5; session timeout 4.10 and 6.3; logout 3.1. Cookie flags have no UI (DESIGN.md 4.5).
- Section 3: view 4.7; add and edit 4.8; delete 4.7 and 6.1; copy, show/hide, clipboard clear 4.7 and section 7; list shows name and website only 4.6.
- Section 4: generator 4.9; available in add/edit 4.8; copy 4.9.
- Section 5: events and own log 4.11.
- Section 6: dark default and light option 2.1 and 4.10; layouts 2.6; keyboard, focus, labels, announced errors section 8.

**Items fixed (UI_DESIGN.md only, no new screens):**
1. 3.1: added what Log out does (ends session, clears vault key) and that the top-bar theme toggle saves the choice for the account.
2. 4.3: added the "email not verified" state, with a Resend button (verified-email rule in REQUIREMENTS section 1 had no login state).
3. 4.9: added that the password is made in the browser with a secure random source.
4. 4.11: added that the log never shows passwords or item values.

**Reset warning vs PRD 4.1:** PRD says "the vault is wiped on reset". UI copy (4.1 and 4.5) says "saved logins will be deleted". Same meaning, and README says "wiped". No change made. Wording differs on purpose (plain language for users).

**Colors changed:** none (one token added: `--border-input`, see open question 4). Every text pair in section 2.1 passes 4.5:1 in its theme. Lowest: `--success` on `--surface-2` (light) 5.01, `--link` on `--surface-2` (dark) 5.20, `--danger` on `--danger-bg` (light) 5.30.

**Open questions (not guessed):**
1. RESOLVED (user, 2026-12-21): login is blocked until the email is verified. The 4.3 unverified state stays. PRD.md section 7 and REQUIREMENTS.md still say "suggested, to confirm"; update them in a later step.
2. RESOLVED (user, 2026-12-21): the 4.3 wording "Verify your email before you log in." is approved.
3. RESOLVED (user, 2026-12-21): only password viewed and password copied are logged. Copying a username is not logged. DESIGN.md 4.4 still mentions a username copy event; fix it in a later step.
4. RESOLVED (user, 2026-12-21): added token `--border-input` #64748B (both themes) in UI_DESIGN.md 2.1 and 2.3. Contrast against bg, surface, surface-2: dark 4.02, 3.65, 3.26; light 4.55, 4.76, 4.34 (all 3:1 or more). `--border` is kept for dividers.
5. RESOLVED (user, 2026-12-21): auth pages always use the dark theme; added to UI_DESIGN.md 3.3.
6. RESOLVED (user, 2026-12-21): the generator is a panel in add/edit only. Dialog wording removed from UI_DESIGN.md 4.9 and the component table.

**Later decisions (user, 2026-12-21):**
- Clipboard auto-clear is 30 seconds (final). PRD.md section 7 and REQUIREMENTS.md still say "to confirm"; update them in a later step.
- Resend verification email uses a new resend endpoint that takes the email and answers the same for any email. UI_DESIGN.md 4.2 now shows an email field with the Resend button. DESIGN.md (API list) needs a resend route in a later step.
- Resend result text (same for any email): "If this email needs verification, we sent a new link." Added to UI_DESIGN.md 4.2.
- Email verification link is valid for 24 hours and works once. DESIGN.md (email_verification_tokens) has no duration; add it in a later step.
