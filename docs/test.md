# Test: Step 0.4 (design owner sign-off)

Run these checks after step 0.4. Tick a box when the result matches "Expected". Run commands from the repo root.

## A. Scope

- [ ] **A1.** `grep -n "0\.4\." docs/TASKS.md` Expected: `- [x] 0.4.`; 0.5 is still `[ ]`.
- [ ] **A2.** `git show --stat HEAD` Expected: only `UI_DESIGN.md`, `TASKS.md`, `TODO.md`, `test.md`.
- [ ] **A3.** `TODO.md` has a "Step 0.4 result" section with the three decisions.

## B. Section 10 of UI_DESIGN.md

- [ ] **B1.** The heading is "Design decisions (signed off)" and the text says there are no open design points for v1.
- [ ] **B2.** Accent color `#4F46E5` is listed as final. `grep -n "4F46E5" docs/UI_DESIGN.md` Expected: `--primary` is still #4F46E5 in both themes in section 2.1.
- [ ] **B3.** Name "Lockbox Hub" with a lock icon, no logo file.
- [ ] **B4.** Icon set is Lucide, with the lock icon named.
- [ ] **B5.** `grep -n -i "confirm before the first release\|pick one open-source" docs/UI_DESIGN.md` Expected: no match (old open-point wording is gone).

## C. Nothing else changed

- [ ] **C1.** `git diff HEAD~1 -- docs/UI_DESIGN.md` Expected: only section 10 changed. Colors, copy and tokens in sections 2 to 6 are untouched.
- [ ] **C2.** Name and icon in section 3.3 (auth layout: "app name and a small lock icon") still agree with section 10.

## D. Follow-ups still open (not part of 0.4)

- [ ] **D1.** Step 0.5 (tokens into the theme file) is waiting for step A1, as `TASKS.md` says.
- [ ] **D2.** `PRD.md`, `REQUIREMENTS.md` and `DESIGN.md` still need the small updates listed in earlier reports (verification, clipboard time, username event, resend route, link lifetime).

## Result

Date tested: ____  Tested by: ____  Result: pass / fail  Notes: ____
