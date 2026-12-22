# TODO: Current step

## Phase B code review fixes (before the phase PR)

### Goal

Fix the two low findings from the `code-reviewer` run on `phase-b-crypto`.

### Skills used

- `code-reviewer`: produced the findings.

### Exact actions and result

- [x] 1. `deriveMasterKey` now requires `params`, so login code cannot forget the user's stored settings.
- [x] 2. Settings above 1 GiB, 10 passes or parallelism 4 are rejected (`MAX_KDF_PARAMS` in `config.ts`). Raise these before raising the defaults above them.

### Acceptance criteria

- [x] `npm test` (42), `lint`, `typecheck` pass
- [x] The fixed key chain values are unchanged

**Next:** push `phase-b-crypto`, open the PR into `develop`. Then Phase C (password generator). Not started.
