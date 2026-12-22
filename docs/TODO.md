# TODO: Current step

## Step C3. Unit tests for the generator

### Goal

Confirm that length, character types, randomness and the empty selection error are all tested, and close any gap.

### Inputs

- `TASKS.md` C3
- `tests/unit/generator.test.ts` (written with C1 and C2)

### Skills used

- None for writing the tests. `code-reviewer` runs next, before the phase C PR.

### Exact actions

1. Check the existing tests against the four requirements.
2. Add `tests/unit/generator-randomness.test.ts` for how evenly characters and positions are used.
3. Change the code on purpose to confirm the tests fail, then restore it.
4. Tick C3. No change to `src/`.

### Acceptance criteria

- [x] Length, character types and the empty selection error are covered
- [x] Each character of a type appears about equally often
- [x] No character type is favoured in any position
- [x] Skewed, patched-position and `Math.random` versions make a test fail
- [x] `npm test`, `lint`, `typecheck` pass

## Step C3 result

**Gap found:** the tests showed that every character appears, but not how evenly. `generator-randomness.test.ts` (5 tests) closes it. Its limits are 6 standard deviations, so it should practically never fail by chance.

**Note:** if a type's characters become unreachable, the "at least one of each" loop never ends, so the tests hang instead of failing.

**Next:** `code-reviewer` run on phase C, then the PR into `develop`. Not started.
