# TODO: Current step

## Step A1 (with 0.5). Create the Next.js project and the theme file

### Goal

Create the Next.js project (App Router, TypeScript, Tailwind CSS, ESLint, `src` folder) and put the `UI_DESIGN.md` section 2 tokens into the theme file (this also completes step 0.5).

### Inputs

- `README.md` (tech stack), `DESIGN.md` (stack), `UI_DESIGN.md` section 2 (tokens)

### Exact actions

1. Create the project with `create-next-app` (App Router, TypeScript, Tailwind, ESLint, `src` folder, `@/*` alias, npm).
2. Replace the demo page, demo fonts and demo colors with the section 2 tokens in `src/app/globals.css`: dark default, `data-theme="light"` override, Inter and JetBrains Mono, focus ring.
3. Expose the tokens to Tailwind utilities with an `@theme inline` block (Tailwind v4 has no `tailwind.config` file).
4. Tick A1 and 0.5 in `TASKS.md`. Do not add test tools, env file, database or middleware (steps A2 to A7).

### Acceptance criteria

- [x] `npm run dev` / `npm run build` work and show the "Lockbox Hub" placeholder page
- [x] `npm run lint` passes and `npx tsc --noEmit` passes
- [x] All 15 color tokens exist for dark and light, with the exact values from section 2.1
- [x] Tokens are usable as Tailwind classes (for example `bg-surface`, `text-text-muted`)
- [x] Inter and JetBrains Mono are loaded; focus ring is 2px `--link`, offset 2px
- [x] No A2 to A7 work and no new screens or components

## Step A1 result

**Versions installed:** Next.js 16.5.3, React 19.3.1, Tailwind CSS 4.3.3, ESLint 10, TypeScript 5.

**Files:** `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `.gitignore`, `AGENTS.md` (written by `create-next-app`), `src/app/{layout.tsx,page.tsx,globals.css,favicon.ico}`. Demo SVGs in `public/` were removed.

**Checks run:** `npm run lint` passes, `npx tsc --noEmit` passes (after a build, which generates the `LayoutProps` type), `npm run build` passes. Compiled CSS contains both theme token sets.

**Notes / for later steps:**
- `.gitignore` has `.env*`, which would also ignore `.env.example`. Fix it in A3.
- `README.md` lists `npm run typecheck`; it is added in A2 with the other scripts.
- `src/app/favicon.ico` is still the Next.js default. No logo file in v1, so replace it with a lock icon later.
- Spacing scale (4 to 48) and breakpoints use Tailwind defaults (4px unit, 640px, 1024px), which match section 2.3 and 2.6.

**Open questions:** none.

**Next:** step A2 (test tools and npm scripts). Not started.
