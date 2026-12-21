# Test: Step 0.1 (check the UI design against the requirements)

Run these checks after step 0.1. Tick a box when the result matches "Expected". Run commands from the repo root.

## A. Scope of the change

- [ ] **A1. Only allowed files changed.** Run `git diff --stat develop...HEAD -- . ':!CLAUDE.md'` and look at the step 0.1 commit (`git show --stat 4f7cbfd`).
  Expected: only `UI_DESIGN.md`, `TASKS.md`, `TODO.md` changed in the step 0.1 commit.
- [ ] **A2. `TASKS.md` ticked.** Run `grep -n "0\.1\." TASKS.md`.
  Expected: the line starts with `- [x] 0.1.`. Items 0.2 to 0.5 are still `[ ]`.
- [ ] **A3. Report exists.** Open the bottom of `TODO.md`.
  Expected: a "Step 0.1 result" section with items checked, items fixed, colors changed, and open questions.

## B. Requirement coverage (each requirement has a screen or behavior)

Open the requirement, then find the text in `UI_DESIGN.md`.

| # | Requirement (REQUIREMENTS.md) | Find in UI_DESIGN.md | Expected |
|---|---|---|---|
| B1 | Sign up with email and master password | 4.1 | Email, password, confirm fields and "Create account" button |
| B2 | Verify email before first login | 4.2 and 4.3 | Verify screen, and the "Verify your email before you log in." state with Resend on log in |
| B3 | Log in | 4.3 | "Log in" button and fields |
| B4 | Log out from this device | 3.1 | Log out ends the session, clears the vault key, goes to log in |
| B5 | Generic error on wrong login | 4.3 | "Email or master password is incorrect." |
| B6 | Request reset email | 4.4 | "Send reset link" and the fixed after-submit text |
| B7 | Set new password from link | 4.5 | New and confirm fields |
| B8 | Link expires in 30 minutes, one use | 4.4 and 4.5 | "30 minutes" text and "no longer valid" state |
| B9 | Warning before reset | 4.5 | Danger banner and required checkbox |
| B10 | Reset wipes the vault | 4.5 | Button "Reset and delete my logins" |
| B11 | Session timeout 1 hour or 1 day | 4.10 | Radio group "1 hour" and "1 day" |
| B12 | Session ends at timeout | 6.3 and 4.3 | Redirect with the session-expired banner |
| B13 | Add, view, edit, delete login | 4.6 to 4.8, 6.1 | Screens and the delete confirm dialog |
| B14 | Copy username and password | 4.7 | Two copy buttons with toasts |
| B15 | Password hidden, show/hide toggle | 4.7 and 4.8 | Masked value and Show/Hide button |
| B16 | Clipboard auto-clear | 4.7 and 7 | 30-second text |
| B17 | List shows name and website only | 4.6 | Name and website in the row |
| B18 | Generator: length, types, one type stays on | 4.9 | Slider 8 to 64, four checkboxes, "Keep at least one option on." |
| B19 | Generator in add/edit and copy | 4.8 and 4.9 | Generate button, Copy button |
| B20 | Audit events and own log | 4.11 | Four event labels, table, Device column |
| B21 | Dark default, light option, saved per user | 2.1, 3.1, 4.10 | Both themes; toggle and Settings save to the account |
| B22 | Phone, tablet, desktop layouts | 2.6 | Three breakpoints |
| B23 | Keyboard, focus, labels, announced errors | 2.4 and 8 | Checklist items present |

- [ ] All 23 rows pass.

## C. The four gap fixes

Run `grep -n` for each phrase in `UI_DESIGN.md`.

- [ ] **C1.** `grep -n "clears the vault key" UI_DESIGN.md` Expected: found in 3.1 (Log out).
- [ ] **C2.** `grep -n "saves the choice for the account" UI_DESIGN.md` Expected: found in 3.1 (theme toggle).
- [ ] **C3.** `grep -n "Verify your email before you log in" UI_DESIGN.md` Expected: found once, in 4.3, shown only after correct email and password (no hint for unknown emails).
- [ ] **C4.** `grep -n "secure random source" UI_DESIGN.md` Expected: found in 4.9.
- [ ] **C5.** `grep -n "never show a password" UI_DESIGN.md` Expected: found in 4.11.

## D. Decisions made after the review

- [ ] **D1. Border token.** `grep -n "border-input" UI_DESIGN.md` Expected: token in the 2.1 table (#64748B both themes) and mentioned in 2.3.
- [ ] **D2. Auth pages dark.** `grep -n "always dark" UI_DESIGN.md` Expected: found in 3.3.
- [ ] **D3. No generator dialog.** `grep -n -i "dialog" UI_DESIGN.md` Expected: no line says the generator opens as a dialog (4.9 and the component table say add/edit only).
- [ ] **D4. Username copy not logged.** Read 4.7 and 4.11. Expected: only password view and password copy are logged.

## E. Reset warning matches the PRD

- [ ] **E1.** Compare `PRD.md` 4.1 ("the vault is wiped on reset") with `UI_DESIGN.md` 4.1 and 4.5.
  Expected: both say saved logins are deleted on reset, and the warning shows before the user confirms.
- [ ] **E2.** On the sign up screen (4.1), the warning banner and the required checkbox both exist.

## F. Contrast (WCAG 2.2 AA)

Run this from the repo root (needs Node):

```powershell
node -e "const L=h=>{const c=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=0.03928?x/12.92:((x+0.055)/1.055)**2.4);return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]};const cr=(a,b)=>{const [x,y]=[L(a),L(b)].sort((p,q)=>q-p);return ((x+0.05)/(y+0.05)).toFixed(2)};console.log('dark text/bg',cr('F1F5F9','0B0F19'),'light text/bg',cr('0F172A','F8FAFC'),'dark input border/surface-2',cr('64748B','1C2435'),'light input border/surface-2',cr('64748B','F1F5F9'))"
```

- [ ] **F1.** Text pairs: Expected 4.5 or more for every text pair in 2.1 (lowest recorded: 5.01).
- [ ] **F2.** Input border: Expected 3.00 or more against `--bg`, `--surface` and `--surface-2` in both themes (lowest recorded: 3.26).
- [ ] **F3.** Errors never rely on color alone (2.1 note: icon or text label required).

## G. Open questions

- [ ] **G1.** In the "Step 0.1 result" section of `TODO.md`, all six open questions are marked RESOLVED.
- [ ] **G2.** Follow-ups still open (not part of step 0.1): `PRD.md` section 7 and `REQUIREMENTS.md` still say verification is "suggested, to confirm"; `DESIGN.md` 4.4 still mentions a username copy event.

## Result

Date tested: ____  Tested by: ____  Result: pass / fail  Notes: ____
