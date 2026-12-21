# Test: Step A1 (Next.js project and theme tokens)

Run these checks after step A1. Tick a box when the result matches "Expected". Run commands from the repo root.

## A. Scope

- [ ] **A1.** `grep -nE "0\.5\.|A1\.|A2\." docs/TASKS.md` Expected: 0.5 and A1 are `[x]`; A2 is `[ ]`.
- [ ] **A2.** `git status --short` Expected: project files, `src/`, `docs/TODO.md`, `docs/test.md`, `docs/TASKS.md` only. No `.env*`, no test tools, no `drizzle`, no `middleware`.

## B. Project builds

- [ ] **B1.** `npm install` Expected: finishes, 0 vulnerabilities.
- [ ] **B2.** `npm run lint` Expected: no errors.
- [ ] **B3.** `npm run build` then `npx tsc --noEmit` Expected: both succeed.
- [ ] **B4.** `npm run dev`, open http://localhost:5000 Expected: dark page, centered "Lockbox Hub" heading, tab title "Lockbox Hub", no console errors.

## C. Tokens

- [ ] **C1.** Open `src/app/globals.css`. Expected: 15 tokens in `:root` (dark) and 15 in `[data-theme="light"]`, values match `UI_DESIGN.md` section 2.1.
- [ ] **C2.** In browser devtools run `document.documentElement.dataset.theme = "light"`. Expected: page turns light (#F8FAFC background, dark text).
- [ ] **C3.** In devtools run `getComputedStyle(document.body).fontFamily`. Expected: starts with Inter.
- [ ] **C4.** Press Tab on the page after adding any focusable element (or inspect `:focus-visible` rule). Expected: 2px solid `--link` outline, 2px offset.
- [ ] **C5.** Check the Tailwind mapping: temporarily add `className="bg-surface text-text-muted"` to the heading. Expected: surface color and muted text. Revert after.

## D. Not included

- [ ] **D1.** No screens, shared components, auth, database or test tools exist yet. Expected: only the placeholder home page.
