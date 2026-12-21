# TODO: Current step

## Step 0.3. Low-fidelity wireframes

### Goal

Make a low-fidelity wireframe for every screen in `UI_DESIGN.md` section 4, at phone and desktop width, so the design owner can review layout before any code. Wireframes use grey boxes and the exact copy text. They do not set colors or fonts.

### Inputs

- `UI_DESIGN.md` sections 3, 4, 5 and 6
- Tool chosen by the user: HTML pages in the repo (no external tool)

### Output

`docs/wireframes/`: `index.html` (links), `auth.html`, `vault.html`, `tools.html`, `wireframe.css`. Open `index.html` in any browser.

### Exact actions

1. Make one wireframe per screen: sign up (and check your email), verify email, log in, forgot, reset, vault list (and its states), item detail, add/edit, generator, settings, activity, and the two dialogs.
2. Show phone (375 px) and desktop (1024 px and up) for each.
3. Use the copy text from `UI_DESIGN.md` exactly. Mark any text the design does not give as a placeholder.
4. List open questions. Do not guess.
5. Tick 0.3 in `TASKS.md`.

### Acceptance criteria

- [x] Every screen in section 4 has a phone and a desktop wireframe
- [x] Dialogs in section 6 are included
- [x] Copy text matches `UI_DESIGN.md`; no placeholders are left
- [x] Desktop uses two panes for vault screens; phone uses one column with the floating Add login button
- [x] Pages open in a browser with no tools or network
- [x] Open questions are listed, not guessed

## Step 0.3 result

**Made:** 14 wireframe groups across 3 pages (auth: 6, vault: 5, tools: 3, including the vault states and the dialogs). Each shows phone and desktop.

**Open questions (not guessed):**
1. RESOLVED (user, 2026-12-21): headings are "Forgot master password?" and "Reset master password". Added to UI_DESIGN.md 4.4 and 4.5.
2. RESOLVED (user, 2026-12-21): the expired-state button is "Request a new link". Added to UI_DESIGN.md 4.5.
3. RESOLVED (user, 2026-12-21): on desktop the add and edit form opens in the right pane. Added to UI_DESIGN.md 4.8.
4. RESOLVED (user, 2026-12-21): the Check your email screen has a Resend button (uses the email just entered, same result text as 4.2) and a Back to log in link. Added to UI_DESIGN.md 4.1.

**Open questions:** none.
