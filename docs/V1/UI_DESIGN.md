# UI Design: Lockbox Hub (v1)

This file is the design guide for frontend developers. It says what each screen looks like, which parts it uses, how it behaves, and what text it shows. Build from this file. If something is missing, ask before guessing.

Related docs: `PRD.md` (what we build), `REQUIREMENTS.md` (checklist), `DESIGN.md` (tech and security).

## 1. Design principles

1. **Calm and clear.** Dark, quiet surfaces. One accent color for the main action.
2. **Safe by default.** Passwords are hidden. Destructive actions need a confirm step.
3. **One main action per screen.** The primary button is always obvious.
4. **Works with the keyboard and screen readers.** Every control has a label and a visible focus ring.
5. **Mobile first.** Design the phone layout first, then add the wider layouts.

## 2. Design tokens

Use CSS variables named like the token. Dark is the default theme. Light is set with `data-theme="light"` on the signed-in shell, and the CSS applies it to the whole document.

### 2.1 Colors

| Token | Dark | Light | Used for |
|---|---|---|---|
| `--bg` | #141415 | #EEF1F3 | Page background |
| `--surface` | #19191B | #FFFFFF | Cards, dialogs, top bar |
| `--surface-2` | #232325 | #E6EAED | Hover rows, code-like boxes |
| `--field` | #232325 | #FFFFFF | Inputs, unchecked boxes and radios |
| `--selected` | #232325 | #D5EDE9 | The chosen login in the list |
| `--border` | #2C2C2F | #D3DADF | Dividers and card edges |
| `--border-input` | #77777D | #6B757D | Edges of inputs, checkboxes, radios, and outlined buttons (3:1 or more) |
| `--text` | #EDEDED | #11181D | Main text |
| `--text-muted` | #A1A1A6 | #48545D | Help text, labels, timestamps |
| `--primary` | #0F766E | #0F766E | Primary buttons, selected states |
| `--primary-text` | #FFFFFF | #FFFFFF | Text on primary buttons |
| `--link` | #5EEAD4 | #0B655E | Links, focus ring |
| `--danger` | #F87171 | #B91C1C | Delete, errors |
| `--danger-bg` | #3B1D1D | #FDE5E5 | Error banner background |
| `--warning` | #FBBF24 | #854008 | Warnings |
| `--warning-bg` | #3A2E12 | #FDF0C4 | Warning banner background |
| `--success` | #34D399 | #046C4E | Success toast text, copied state |
| `--digit` | #93C5FD | #1D4ED8 | Digits in a shown or generated password |
| `--symbol` | #FBBF24 | #9A3D07 | Symbols in a shown or generated password |

Contrast: all text pairs meet WCAG 2.2 AA (4.5:1 minimum for normal text), placeholders included, which use `--text-muted`. Do not use color alone to show an error. Always add an icon or a text label.

### 2.2 Typography

- Font: Geist (fallback: system-ui, Segoe UI, Roboto, sans-serif).
- Base size: 16px. Line height: 1.5 for body, 1.25 for headings.
- Scale: 12 (caption), 14 (small), 16 (body), 18 (large body), 20 (h3), 24 (h2), 32 (not used since V2).
- Font weights used: 400 (body), 500 (labels, buttons, headings).
- Shown and generated passwords colour digits `--digit` and symbols `--symbol`.
- Passwords and generated codes use a monospace font (Geist Mono or ui-monospace).

### 2.3 Spacing and shape

- Spacing scale (px): 4, 8, 12, 16, 24, 32, 48. Use only these values.
- Corner radius: 8px for inputs and buttons, 12px for cards and dialogs, 999px for pills and avatars.
- Border: 1px solid `--border` for dividers and cards. Form controls use `--border-input`.
- Shadows: dark theme uses a subtle shadow only on dialogs. Light theme uses a soft shadow on cards.

### 2.4 Focus ring

- 2px solid `--link` with a 2px offset from the element.
- Never remove the focus ring. Never hide it with `outline: none` alone.

### 2.5 Touch targets

- Minimum size for any tappable control: 44 x 44 px.
- Space between tappable controls: at least 8px.

### 2.6 Controls and icons

- Checkbox: 20px, 6px corners. Unchecked: `--field` with a `--border-input` edge. Checked: `--primary` with a white tick.
- Radio: 20px circle. Unchecked as the checkbox. Checked: white centre inside a 6px `--primary` ring.
- Slider: 4px track in `--surface-2`, filled part `--primary`, 20px thumb in `--text`, 44px high target.
- In Windows high contrast mode the native controls are used.
- Icons are line icons in the Lucide style, stroke 1.5, never text characters.

### 2.7 Breakpoints

| Name | Width | Layout |
|---|---|---|
| Phone | below 640px | One column. Item detail opens as a new full screen. |
| Tablet | 640px to 1023px | Vault screens: one centred column, 600px max, with 64px list rows. |
| Desktop | 1024px and up | Two panes: list on the left, detail on the right. |

Max content width on desktop: 1040px, centred, the same for the top bar and every signed-in screen. Page content starts at its left edge.
Page padding is 16px, and 32px by 24px from 1024px.

## 3. App layout

### 3.1 Top bar (all signed-in screens)

- Left: lock icon and app name "Lockbox Hub" (links to the vault).
- Right: Vault, Activity, Settings, Log out and the theme toggle (icon button), all quiet (no edge, muted text). The current page has the `--selected` background.
- On phone: the top bar shows the app name, theme toggle, and a menu icon button (label "Menu") that opens Vault, Activity, Settings, and Log out.
- Height: 56px. Background: `--surface`. Bottom border: `--border`.
- Log out: ends the session, clears the vault key from memory, and goes to the log in page. If it fails, a banner under the bar says "Something went wrong. Check your connection and try again." and the user stays.
- Theme toggle: changes the theme right away and saves the choice for the account (same value as Settings, see 4.10).

### 3.2 Floating add button (phone only)

- Round button, 56px, bottom right, 16px from the edges.
- Label: "Add login". Icon: plus.
- Respects the phone safe area at the bottom.

### 3.3 Auth layout (sign up, log in, reset pages)

- Centered card, max width 400px, on `--bg`. Headings are 24px.
- App name and a small lock icon at the top.
- No top bar.
- Theme: always dark, because the user is not known yet. After log in, the saved theme applies.

## 4. Screens

Each screen lists: purpose, layout, main parts, states, and copy. Use the copy text exactly as written.

### 4.1 Sign up

- **Purpose:** create an account with email and master password.
- **Layout:** auth card. Heading "Create your account".
- **Parts:**
  - Email field (type email, autocomplete "email")
  - Master password field with show/hide toggle (autocomplete "new-password")
  - Confirm master password field
  - Warning banner (always visible above the button): "If you forget your master password, you can reset it by email, but your saved logins will be deleted. We cannot recover them."
  - Checkbox: "I understand my saved logins will be deleted if I reset my master password." (required before submit)
  - Primary button: "Create account"
  - Link: "Already have an account? Log in"
- **States:**
  - Loading: button shows spinner and text "Creating account..." and is disabled.
  - Error (email taken): show a generic message "We could not create this account. Try a different email or log in."
  - Error (passwords do not match): under the confirm field, "Passwords do not match."
  - Rate limited (also for Resend, here and in 4.2 and 4.3): "Too many attempts. Try again in a few minutes."
  - Error (anything else, such as no network): banner "Something went wrong. Check your connection and try again." The page error screen shows the same text with a "Retry" button. While a page loads, a spinner is announced as "Loading...".
- **After success:** go to a "Check your email" screen. Text: "We sent a link to {email}. Open it to verify your account." Below it: a "Resend" button (uses the email just entered; result text as in 4.2) and a link "Back to log in".

### 4.2 Verify email

- **Purpose:** confirm the email link.
- **Heading:** "Verify email".
- **States:** ready ("Press the button to verify your email." with a "Verify email" button; the link is not used until it is pressed), verifying (spinner, announced as "Verifying..."), success ("Your email is verified. Log in to continue." with a Log in button), expired or used link ("This link is no longer valid. Request a new one." with an email field and a Resend button). After Resend, always show "If this email needs verification, we sent a new link."
- **Verification email** (plain text): subject "Verify your email for Lockbox Hub". Text: "Open this link to verify your account:", the link, then "The link works once and expires in 24 hours. If you did not create an account, ignore this email."

### 4.3 Log in

- **Purpose:** log in with email and master password.
- **Layout:** auth card. Heading "Log in".
- **Parts:**
  - Email field
  - Master password field with show/hide toggle
  - Checkbox "Keep me logged in" is not used. Session length comes from Settings.
  - Primary button: "Log in"
  - Links: "Forgot master password?" and "Create an account"
- **States:**
  - Loading: "Logging in..." on the button, disabled.
  - Error (any wrong detail): "Email or master password is incorrect." Never say which one is wrong.
  - Rate limited: "Too many attempts. Try again in a few minutes."
  - Session expired (from redirect): info banner "You were logged out for your safety. Log in again."
  - Email not verified (shown only after the email and master password are correct): danger banner "Verify your email before you log in." with a Resend button (same as 4.2).

### 4.4 Forgot master password

- **Purpose:** request a reset email.
- **Layout:** auth card. Heading "Forgot master password?"
- **Parts:** email field, primary button "Send reset link", link "Back to log in".
- **After submit (always the same):** "If this email has an account, we sent a reset link. The link expires in 30 minutes."
- **Reset email** (plain text): subject "Reset your Lockbox Hub master password". Text: "Open this link to reset your master password:", the link, then "Resetting deletes all your saved logins. The link works once and expires in 30 minutes. If you did not ask for this, ignore this email."

### 4.5 Reset master password

- **Purpose:** set a new master password from the email link.
- **Layout:** auth card. Heading "Reset master password"
- **Parts:**
  - Danger banner (always visible): "Resetting your master password will delete all your saved logins. This cannot be undone."
  - Checkbox: "I understand my saved logins will be deleted." (required)
  - New master password field with show/hide toggle
  - Confirm new master password field
  - Primary button (danger style): "Reset and delete my logins"
- **States:**
  - Loading: "Resetting..." on the button.
  - Link expired or used: "This reset link is no longer valid. Request a new one." with a button "Request a new link" to the Forgot page. Shown as soon as the page opens.
  - Passwords do not match: as in 4.1. Rate limited and other errors: as in 4.1.
- **Confirmation:** the required checkbox and the danger button. No confirm dialog on this page.
- **After success:** go to the log in page with the info banner "Your master password was reset. Log in with your new one."

### 4.6 Vault (list)

- **Purpose:** see all saved logins and copy from them.
- **Desktop layout (two panes):**
  - Left pane (320px wide): page heading "Vault" with the "Add login" button beside it, then the list. In the light theme the list sits in a white card.
  "Add login" is primary only while nothing is open beside the list.
  - The list scrolls on its own, so choosing a login keeps the heading, the button and your place in the list.
  - Right pane: item detail for the selected item, or an empty state if none is selected: a bordered box with a lock icon and "Select a login to see its details."
- **Phone layout:** full-width list. Tapping an item opens the item detail screen. Floating Add login button.
- **List item (VaultListItem):**
  - Left: first letter of the name in a 40px square avatar (`--border` edge).
  - Middle: name (16px, weight 500) and website (14px, `--text-muted`), shown without `https://`.
  - Right: no buttons on the list. The whole row is a link or button.
  - Row height: at least 56px. Hover and focus: background `--surface-2`.
- **States:**
  - Loading: 5 skeleton rows (grey pulsing bars, same height as real rows). Screen readers hear "Loading your logins".
  - Empty: illustration-free empty state. Heading "No logins yet". Text "Add your first login to get started." Button "Add login".
  - Error loading: banner "We could not load your logins. Try again." with a Retry button.
  - Vault key gone (page reload or new tab): the session ends and the log in page shows the info banner "Log in again to open your vault."
  - Decryption error on one item: that row shows "Could not open this item" in `--danger`. Other rows still show.

### 4.7 Item detail (view a login)

- **Purpose:** see one login and copy its username or password.
- **Parts:**
  - Heading with the item name
  - One card with a row each for Website, Username and Password
  - Website (link, opens in a new tab with `rel="noopener noreferrer"`)
  - Username row: label "Username", value, button "Copy username"
  - Password row: label "Password", masked value "••••••••••••", button "Show" (toggles to "Hide"), button "Copy password"
  - The copy buttons are icon buttons; their names are the labels above, and "Copied" for 2 seconds after
  - Buttons: "Edit" (secondary), "Delete" (danger, text style), side by side under the card
- **Behavior:**
  - Password is hidden on load. Showing it is logged to the audit log, also when the edit form (4.8) shows it.
  - Copy: shows a toast "Password copied. It will be cleared from your clipboard in 30 seconds." Copying is logged.
  - Copy username: toast "Username copied."
  - Delete: opens the Confirm dialog (see 5.6).
- **Phone:** full screen with a back button at the top left, label "Back to vault".

### 4.8 Add or edit login

- **Purpose:** create or change a login.
- **Layout:** on desktop the form opens in the right pane and the list stays on the left. On phone it is a full screen.
- **Parts (form, in this order):**
  - Name (required). Placeholder "For example, Work email"
  - Website (optional). Placeholder "https://example.com"
  - Username (optional)
  - Password (required) with show/hide toggle and a "Generate" button
  - Heading "Add login", or "Edit login" on edit
  - Primary button "Save login" (or "Save changes" on edit)
  - Quiet button "Cancel", beside Save (stacked on phone)
- **Generate button:** opens the Password generator panel (see 4.9) under the password field.
- **Validation:**
  - Name empty: "Enter a name for this login."
  - Website not a valid web address: "Enter a full web address, like https://example.com."
  - Password empty: "Enter a password or generate one."
- **Behavior:**
  - Save is disabled until required fields are valid.
  - After save, return to the item detail (edit) or the vault list (new) and show toast "Login saved."
  - Leaving with unsaved changes asks: "Discard changes?" with buttons "Discard" and "Keep editing".

### 4.9 Password generator (panel)

- **Purpose:** make a strong password.
- **Location:** a panel under the password field in the add/edit form.
- **Parts:**
  - Generated password shown in monospace, read-only, full width
  - Button "Regenerate" (icon and text)
  - Button "Copy" (icon and text)
  - Length slider with a number box next to it. Range 8 to 64. Default 20.
  - Checkboxes: "Uppercase letters (A-Z)", "Lowercase letters (a-z)", "Numbers (0-9)", "Symbols (!@#$...)"
  - Button "Use this password" (secondary, so the form keeps one primary button)
- **Rules:**
  - The password is made in the browser with a secure random source. It is never sent to the server.
  - Symbols are exactly these 23: `!@#$%^&*()-_=+[]{};:,.?`
  - A generated password has at least one character of each type that is on.
  - At least one checkbox must stay on. If the user turns off the last one, that checkbox stays on and shows the text "Keep at least one option on."
  - Strength text under the password: "Weak" (under 60 bits), "Strong" (60 to 99), "Very strong" (100 or more). Bits are length times log2 of the number of characters in use. Do not use color alone.
  - Screen reader labels: "Generated password", "Length", and "Character types" for the group of checkboxes.

### 4.10 Settings

- **Purpose:** session length and theme.
- **Parts:**
  - Heading "Settings"
  - Section "Session": radio group with two options "1 hour" and "1 day". Help text: "You will be logged out after this much time without activity."
  - Section "Appearance": radio group "Dark" and "Light". Dark is the default.
  - Button "Save settings". Save is disabled until something changes.
- **Behavior:**
  - Theme changes right away as a preview. Saving stores it for the account.
  - Toast on save: "Settings saved."

### 4.11 Activity (audit log)

- **Purpose:** see recent security events on the account.
- **Parts:**
  - Heading "Activity"
  - Help text "These events are recorded for your account."
  - List or table with columns: Event, Time, Device (browser and IP).
  - Event labels: "Logged in", "Failed login attempt", "Password viewed", "Password copied".
  - Rows show only the event, time, and device. They never show a password or any item value.
- **Layout:** table on desktop, stacked cards on phone.
- **States:** loading skeleton; empty "No activity yet."; error with Retry.

### 4.12 Page not found

- **Purpose:** shown for any address that does not exist. Added after the Phase A code review (design owner approved).
- **Parts:**
  - Heading "Page not found"
  - Text "The page you are looking for does not exist."
  - Link "Go to home page" (goes to `/`)
- **Layout:** centered on `--bg`, no top bar.

### 4.13 Error screens

- **Purpose:** shown when a page or a login cannot load.
- **Parts:** the danger banner and "Retry". A heading "Something went wrong" that only screen readers get, so the page still has its `h1`.

## 5. Components

Build these once and reuse them. Names are for code and must match the component names in the project.

| Component | Purpose | Key rules |
|---|---|---|
| `AppShell` | Top bar, page container, floating add button | Sets max width and padding |
| `TopBar` | App name and actions | Collapses to a menu on phone |
| `ThemeToggle` | Switch dark and light | Icon button with label "Switch to light theme" or "Switch to dark theme" |
| `Button` | Actions | Variants: primary, secondary, quiet, danger. Sizes: default (44px high), small (36px, desktop only) |
| `TextField` | Text input with label and help or error text | Label is always visible. Error text linked with `aria-describedby` |
| `PasswordField` | Password input | Show/hide toggle with `aria-pressed`. Optional Generate button |
| `PasswordGenerator` | Generator panel | Used inside add/edit |
| `Checkbox` and `RadioGroup` | Choices | Labels are clickable. Group has a fieldset and legend |
| `Banner` | Info, warning, danger, success messages | Has icon and text. Uses `role="status"` for info and `role="alert"` for errors |
| `Toast` | Short messages after an action | Stays 5 seconds, or 30 seconds for copy. Has a close button. Announced politely |
| `ConfirmDialog` | Confirm a destructive action | Focus starts on Cancel. Escape closes it |
| `VaultListItem` | One row in the list | Whole row is one button or link |
| `ItemDetail` | Login details | Shows masked password by default |
| `EmptyState` | Message when there is no data | Heading, text, and one button |
| `Skeleton` | Loading placeholder | Has `aria-hidden` and a parent with `aria-busy="true"` |
| `CopyButton` | Copy text to clipboard | Shows "Copied" state for 2 seconds and fires toast |

## 6. Dialogs and confirmation

### 6.1 Delete login (ConfirmDialog)
- Heading: "Delete this login?"
- Text: "{name} will be deleted. This cannot be undone." For an item that cannot be opened: "This item will be deleted. This cannot be undone."
- Buttons: "Cancel" (secondary, focused first) and "Delete" (danger).
- After deleting: return to the vault list and show toast "Login deleted." A damaged item's page also has the Delete button.

### 6.2 Discard changes
- Heading: "Discard changes?"
- Text: "Your changes will not be saved."
- Buttons: "Keep editing" (secondary, focused first) and "Discard" (danger).

### 6.3 Session timeout
- Not a dialog. When the session ends, redirect to the log in page with the session-expired banner (see 4.3).

## 7. Interaction and feedback rules

- **Loading:** if something takes more than 300ms, show a spinner or skeleton. Never leave a blank screen.
- **Success:** a toast at the bottom (phone) or bottom right (desktop). Text is short and states what happened.
- **Errors:** show the message near the place the user acted, and also in a banner for page-level errors. Never show raw server errors.
- **Passwords:** hidden by default everywhere. Never put a password in the page URL, in a console log, or in a toast text.
- **Clipboard:** after copy, the app clears the clipboard after 30 seconds if it still holds the copied value. Show the toast text from 4.7.
- **Destructive actions:** always use a confirm dialog (the reset page confirms with its checkbox instead, 4.5). Reset and delete use the danger color.
- **Keyboard shortcuts:** none in v1. Do not add them without a design review.
- **Focus:** when a page change removes the focused control, focus moves to the new page's heading. A button that is busy or has nothing to do stays focusable. Closing a message returns focus to where it was.
- **Animations:** short fades only (150 to 200ms). Respect `prefers-reduced-motion` and remove motion when it is set.

## 8. Accessibility checklist for every screen

- [ ] Each page has one `h1` and headings in order
- [ ] Every input has a visible label (placeholders are not labels)
- [ ] Errors are linked to their field and announced
- [ ] All controls work with Tab, Shift+Tab, Enter, Space, and Escape (dialogs)
- [ ] Focus ring is visible in both themes
- [ ] Contrast meets WCAG 2.2 AA in both themes
- [ ] Touch targets are at least 44 x 44 px on phone
- [ ] Icons that have no text have an accessible label
- [ ] Dialogs trap focus and return focus to the button that opened them
- [ ] Layout works at 320px wide without horizontal scrolling
- [ ] Text can grow to 200% without breaking the layout

## 9. Handoff notes for frontend developers

1. Start with the tokens in section 2. Put them in one global stylesheet or theme file.
2. Build the components in section 5 before the screens.
3. Build the phone layout first, then the desktop two-pane layout.
4. Use the copy text in section 4 exactly. If copy must change, update this file first.
5. Test each screen in both themes and at 320px, 768px, and 1280px wide.
6. Check every item in section 8 before marking a screen done.
7. Ask the design owner before adding any new screen, color, or component.

## 10. Design decisions (signed off)

Approved by the design owner on 2026-12-21. There are no open design points for v1.

- Accent color: `--primary` #0F766E and the full palette in section 2.1 (V2, approved on 2026-12-30).
- Name and logo: the app name is "Lockbox Hub", shown as text with a lock icon. There is no logo file in v1.
- Icon set: Lucide (open source). Use it everywhere. The lock icon is Lucide "lock".
