# TODO: Current step

## Step 0.2. Confirm the UI copy matches the PRD rules

### Goal

Make sure the copy text in `UI_DESIGN.md` section 4 follows the rules in `PRD.md`, so the UI says nothing the product does not do. Fix `UI_DESIGN.md` only if a mismatch is found. Do not change other docs in this step.

### Inputs

- `PRD.md` (sections 4 and 5: v1 features and out of scope)
- `UI_DESIGN.md` section 4 (screens and copy text)

### Exact actions

1. Read every quoted copy line in `UI_DESIGN.md` section 4.
2. Check each against `PRD.md` section 4: reset wipes the vault, session is 1 hour or 1 day, audit events are login success, login failure, password viewed or copied, generator runs in the browser, accounts are personal.
3. Check that no copy or control belongs to `PRD.md` section 5 (out of scope): no 2FA, sharing, import/export, notes, cards, master password rules, recovery key, teams.
4. Ask the user about anything unclear. Do not guess.
5. Write the result below. Tick 0.2 in `TASKS.md`.

### Acceptance criteria

- [x] Every quoted copy line in section 4 was checked against the PRD
- [x] Reset and sign up copy says the vault (saved logins) is deleted on reset
- [x] No copy or control belongs to PRD section 5
- [x] Mismatches are fixed or listed as questions
- [x] Only `TASKS.md`, `TODO.md`, `test.md` changed (and `UI_DESIGN.md` if a mismatch was fixed)

## Step 0.2 result

**Checked:** all quoted copy in `UI_DESIGN.md` sections 4.1 to 4.11 and the dialogs in section 6.

**Matches the PRD:**
- Reset and sign up warnings say saved logins are deleted (PRD 4.1: vault is wiped on reset). Wording differs on purpose (plain language).
- Settings offers "1 hour" and "1 day" only (PRD 4.1).
- Activity labels are "Logged in", "Failed login attempt", "Password viewed", "Password copied" (PRD 4.4).
- Generator is a browser-side panel with length and four character types (PRD 4.3).
- No copy or control for anything in PRD section 5. The sign up page has no master password rules. There is no recovery key, 2FA, sharing, notes, or import/export.

**Items fixed:** none. No mismatch found, so `UI_DESIGN.md` is unchanged.

**Decisions (user, 2026-12-21):**
- Website and Username stay optional in 4.8. Only Name and Password are required. PRD.md and REQUIREMENTS.md list all four as fields but do not say which are required.
- The sign up error "We could not create this account. Try a different email or log in." stays, even though it hints that an email may exist.

**Notes (no change made):**
- The strength text "Strong" / "Very strong" in 4.9 is not named in the PRD. It belongs to the generator and does not add a rule for the master password.
- 4.3 has a stray line "Checkbox 'Keep me logged in' is not used." It is harmless but could be removed in a later cleanup.

**Open questions:** none.
