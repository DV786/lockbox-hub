# TODO: Current step

## Step A2. Add test tools and npm scripts

### Goal

Add a unit test runner and an end-to-end test runner, plus the npm scripts the README lists, so later steps can write tests right away.

### Inputs

- `README.md` "How to test", `DESIGN.md` section 2 (`tests/unit/`, `tests/e2e/`), `REQUIREMENTS.md` (testing items)
- User choices: Vitest for unit tests, Playwright for end-to-end tests. App port is 5000.

### Exact actions

1. Install `vitest` and `@playwright/test` as dev dependencies, and the Chromium browser for Playwright.
2. Add `vitest.config.ts` (tests in `tests/unit/`, `@/` alias, Node environment) and `playwright.config.ts` (tests in `tests/e2e/`, Chromium, starts `npm run dev` on port 5000).
3. Add scripts: `typecheck`, `test`, `test:e2e` (`lint`, `dev`, `build`, `start` already exist).
4. Add one smoke e2e test (home page) to prove the runner works.
5. Ignore Playwright output folders in `.gitignore`. Tick A2 in `TASKS.md`. Do not add `db:migrate` (needs Drizzle, steps A4 and A6), `.env.example` (A3) or any real unit tests (step B).

### Acceptance criteria

- [x] `npm test` runs Vitest and exits 0 (no unit tests yet)
- [x] A unit test in `tests/unit/` runs, and the `@/` alias works (checked with a temporary test, then removed)
- [x] `npm run test:e2e` starts the app on port 5000, runs the smoke test, and passes
- [x] `npm run typecheck`, `npm run lint` and `npm run build` pass
- [x] No `db:migrate`, `.env.example`, Drizzle, or real tests added

## Step A2 result

**Installed:** `vitest` 5.1.2, `@playwright/test` 1.66.1 (Chromium only). `@types/node` raised from `^20` to `^22.20.8`, because Vitest 5 needs 22 or newer for its peer dependency. This matches the Node 22 runtime.

**Files:** `vitest.config.ts`, `playwright.config.ts`, `tests/e2e/smoke.spec.ts`, `package.json` (3 scripts), `.gitignore` (`/test-results/`, `/playwright-report/`), `package-lock.json`.

**Decisions:**
- Vitest uses the Node environment and `passWithNoTests: true`. Browser-like tests for crypto (step B) may need `jsdom`; decide there.
- Playwright reuses a running dev server when not in CI.
- Only Chromium is installed. Add Firefox and WebKit in step J if wanted.

**Checks run:** `npm test` (exit 0, and passes with a temporary test), `npm run test:e2e` (1 passed), `typecheck`, `lint`, `build`.

**Open items for later:** `db:migrate` is in the README but is added with Drizzle (A4 and A6). `.gitignore` still ignores `.env*` (fix in A3).

**Next:** step A3 (`.env.example`). Not started.
