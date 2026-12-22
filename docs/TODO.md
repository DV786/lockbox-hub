# TODO: Current step

## Step C2. Length and character type options, block empty selections

### Goal

The generator takes a length and the chosen character types, and refuses to run with no type chosen.

### Inputs

- `UI_DESIGN.md` 4.9: length 8 to 64, default 20, four checkboxes, "Keep at least one option on."
- `src/lib/generator/password.ts` (C1)

### Skills used

- None. The behaviour is fully defined by `UI_DESIGN.md` 4.9 and the C1 decisions.
- `code-reviewer`: runs when phase C is complete, before its PR.

### Exact actions

1. Give `generatePassword` options for length and the four types, with the C1 behaviour as the default.
2. Refuse an empty selection and a length outside 8 to 64 or not a whole number.
3. Add unit tests for the new behaviour.
4. Tick C2. No screen (phase E).

### Acceptance criteria

- [x] Any length from 8 to 64 works; others are refused
- [x] For all 15 type selections, only chosen characters appear, and each chosen type at least once
- [x] An empty selection is refused with "Keep at least one option on."
- [x] `npm test`, `lint`, `typecheck` pass

## Step C2 result

**Files:** `src/lib/generator/password.ts` now takes `GeneratorOptions` (`length` and the four types), defaulting to `DEFAULT_OPTIONS`; `DEFAULT_LENGTH` was replaced by it. `tests/unit/generator.test.ts` has 10 tests.

**For phase E:** the screen keeps the last checkbox on; the function also refuses an empty selection, as a safety net.

**Not checked:** no real-browser run and no `test:e2e`, since no page uses this yet.

**Next:** step C3 (check the generator test coverage). Not started.
