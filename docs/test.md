# Test: Step A2 (test tools and npm scripts)

Run these checks after step A2. Tick a box when the result matches "Expected". Run commands from the repo root. Nothing may be running on port 5000 unless you want Playwright to reuse it.

## A. Scope

- [ ] **A1.** `grep -nE "A2\.|A3\." docs/TASKS.md` Expected: A2 is `[x]`; A3 is `[ ]`.
- [ ] **A2.** `git status --short` Expected: `package.json`, `package-lock.json`, `.gitignore`, `vitest.config.ts`, `playwright.config.ts`, `tests/`, `docs/` only. No `.env*`, no `drizzle`, no `middleware`.

## B. Scripts

- [ ] **B1.** `grep -A8 '"scripts"' package.json` Expected: `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `test:e2e`. No `db:migrate` yet.
- [ ] **B2.** `npm run lint` and `npm run typecheck` Expected: no errors.
- [ ] **B3.** `npm run build` Expected: succeeds.

## C. Unit tests (Vitest)

- [ ] **C1.** `npm test` Expected: prints that no test files were found and exits 0 (`echo $?` shows 0).
- [ ] **C2.** Create `tests/unit/tmp.test.ts` with `import pkg from "@/../package.json"; import { expect, test } from "vitest"; test("alias", () => expect(pkg.name).toBe("lockbox-hub"));` then `npm test` Expected: 1 passed. Delete the file after.

## D. End-to-end tests (Playwright)

- [ ] **D1.** `npm run test:e2e` Expected: starts the app on http://localhost:5000, "home page shows the app name" passes, 1 passed.
- [ ] **D2.** After D1 finishes, check port 5000 (`netstat -ano | findstr :5000`) Expected: nothing listening (Playwright stopped the server it started).
- [ ] **D3.** `git status --short` after D1 Expected: `test-results/` is not listed (ignored).

## E. Not included

- [ ] **E1.** No real unit tests, no `.env.example`, no Drizzle, no new screens exist yet.
