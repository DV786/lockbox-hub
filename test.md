# Test: Step 0.3 (wireframes)

Run these checks after step 0.3. Tick a box when the result matches "Expected". Open `docs/wireframes/index.html` in a browser.

## A. Scope

- [ ] **A1.** `grep -n "0\.3\." TASKS.md` Expected: `- [x] 0.3.`; 0.4 and 0.5 are still `[ ]`.
- [ ] **A2.** `git show --stat HEAD` Expected: `docs/wireframes/*`, `TASKS.md`, `TODO.md`, `test.md`, and `UI_DESIGN.md` (only the small additions in 4.1, 4.4, 4.5 and 4.8).
- [ ] **A3.** `TODO.md` has a "Step 0.3 result" section with open questions.

## B. Pages open

- [ ] **B1.** `index.html` opens, and every link goes to the right screen (auth, vault, tools, dialogs).
- [ ] **B2.** `auth.html`, `vault.html`, `tools.html` open with no console errors and no missing styles.
- [ ] **B3.** The pages work offline (no external fonts, scripts or images).

## C. Every screen has phone and desktop

| # | Screen | Page and anchor | Expected |
|---|---|---|---|
| C1 | Sign up | auth #signup | Warning banner, required checkbox, "Create account" |
| C2 | Check your email | auth #check-email | "We sent a link to {email}...", Resend button, Back to log in link |
| C3 | Verify email | auth #verify | Verifying, success, expired (email field and Resend) |
| C4 | Log in | auth #login | Fields, links, and the four banners incl. unverified |
| C5 | Forgot | auth #forgot | "Send reset link", after-submit text with 30 minutes |
| C6 | Reset | auth #reset | Danger banner, checkbox, danger button |
| C7 | Vault list | vault #vault-list | Phone: one column and floating Add login. Desktop: two panes |
| C8 | List states | vault #vault-states | Skeleton, empty, error with Retry, undecryptable row |
| C9 | Item detail | vault #item-detail | Masked password, Show, Copy buttons, Edit, Delete, toast |
| C10 | Add or edit | vault #item-form | Name, Website, Username, Password with Generate, Save, Cancel |
| C11 | Dialogs | vault #dialogs | Delete and Discard, with the focus note |
| C12 | Generator | tools #generator | Slider 8 to 64, four checkboxes, Use this password |
| C13 | Settings | tools #settings | 1 hour / 1 day, Dark / Light, Save settings |
| C14 | Activity | tools #activity | Table on desktop, cards on phone |

- [ ] All 14 rows pass.

## D. Copy and layout rules

- [ ] **D1.** Copy text matches `UI_DESIGN.md` (spot check 5 strings, for example the sign up warning, the delete dialog and the toast texts).
- [ ] **D2.** Phone frames are 375 px wide and show the top bar with a menu button. Desktop frames show Activity, Settings and Log out in the top bar.
- [ ] **D3.** Buttons and inputs are at least 44 px high. Errors show an icon and text, not color only.
- [ ] **D4.** No placeholder text is left: headings "Forgot master password?" and "Reset master password", button "Request a new link", and the desktop form in the right pane all match UI_DESIGN.md.

## E. Open questions

- [ ] **E1.** All four open questions in `TODO.md` are marked RESOLVED and the answers are in `UI_DESIGN.md` (4.1, 4.4, 4.5, 4.8).

## Result

Date tested: ____  Tested by: ____  Result: pass / fail  Notes: ____
