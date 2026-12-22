# TODO: Current step

## Step C1. Password generator function using secure random values

### Goal

A browser-only function that makes a strong random password.

### Inputs

- `PRD.md` 4.3, `UI_DESIGN.md` 4.9, `DESIGN.md` folder layout (`src/lib/generator/`)
- User decisions: symbols `!@#$%^&*()-_=+[]{};:,.?`; at least one character of each selected type

### Skills used

- None. One small function, no design trade-off beyond the decisions above.
- `code-reviewer`: runs when phase C is complete, before its PR.

### Exact actions

1. Add `src/lib/generator/password.ts`: `generatePassword()` with the defaults (length 20, all four types).
2. Use `crypto.getRandomValues`, without modulo bias.
3. Add unit tests.
4. Tick C1. No length or type options (C2), no screen (phase E).

### Acceptance criteria

- [x] 20 characters from the agreed sets, with at least one of each type
- [x] Randomness comes from `crypto.getRandomValues`, without modulo bias
- [x] `npm test`, `lint`, `typecheck` pass

## Step C1 result

**Files:** `src/lib/generator/password.ts` (`generatePassword`, `CHARACTER_SETS`, `DEFAULT_LENGTH`), `tests/unit/generator.test.ts` (5 tests). No new packages.

**Not checked:** no real-browser run and no `test:e2e`, since no page uses this yet.

**Next:** step C2 (length and character type options, block empty selections). Not started.
