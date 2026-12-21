# Test: Step 0.2 (UI copy matches the PRD rules)

Run these checks after step 0.2. Tick a box when the result matches "Expected". Run commands from the repo root.

## A. Scope of the change

- [ ] **A1.** `grep -n "0\.2\." TASKS.md` Expected: line starts with `- [x] 0.2.`; 0.3 to 0.5 are still `[ ]`.
- [ ] **A2.** `git show --stat HEAD` for the step 0.2 commit. Expected: only `TASKS.md`, `TODO.md`, `test.md` (and `UI_DESIGN.md` only if a mismatch was fixed; none was).
- [ ] **A3.** Open the bottom of `TODO.md`. Expected: a "Step 0.2 result" section with checked items, fixed items, decisions, notes and open questions.

## B. Copy matches the PRD

| # | PRD rule | Check in UI_DESIGN.md | Expected |
|---|---|---|---|
| B1 | Reset wipes the vault (4.1) | 4.1 and 4.5 | Both say saved logins are deleted; shown before the user confirms |
| B2 | Session is 1 hour or 1 day (4.1) | 4.10 | Only "1 hour" and "1 day" |
| B3 | Audit events (4.4) | 4.11 | Four labels only: Logged in, Failed login attempt, Password viewed, Password copied |
| B4 | Generator runs in the browser (4.3) | 4.9 | Says it is made in the browser, never sent to the server |
| B5 | Accounts are personal (4.1) | whole of 4 | No team, share, or organization wording |
| B6 | Copy and view actions (4.2) | 4.7 | Copy username, copy password, show/hide only |

- [ ] All rows pass.

## C. Nothing from PRD section 5 (out of scope)

Run each search. Expected: no match that adds a feature.

- [ ] `grep -n -i -E "2fa|two-factor|passkey|totp" UI_DESIGN.md`
- [ ] `grep -n -i -E "share|sharing|team|organization|enterprise|sso" UI_DESIGN.md`
- [ ] `grep -n -i -E "import|export" UI_DESIGN.md`
- [ ] `grep -n -i -E "notes|credit card|identity|recovery key" UI_DESIGN.md` (the heading "Handoff notes for frontend developers" is expected)
- [ ] `grep -n -i -E "at least [0-9]+ characters|must contain|uppercase letter" UI_DESIGN.md` Expected: only matches inside the generator (4.9), none on sign up or reset (v1 has no master password rules).

## D. Decisions recorded

- [ ] **D1.** `TODO.md` says Website and Username are optional in 4.8 and `UI_DESIGN.md` 4.8 shows only Name and Password as required.
- [ ] **D2.** `TODO.md` records that the sign up error text stays as written, and `UI_DESIGN.md` 4.1 still has it.

## E. Notes

- [ ] **E1.** `TODO.md` lists the strength text and the stray "Keep me logged in" line as notes only. Expected: neither was changed.

## Result

Date tested: ____  Tested by: ____  Result: pass / fail  Notes: ____
