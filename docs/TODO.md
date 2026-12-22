# TODO: Current step

## Step B5. Unit tests for all crypto helpers

### Goal

Confirm that every crypto helper is tested with known values, wrong keys and tampered data, and close any gap.

### Inputs

- `TASKS.md` B5
- `tests/unit/` for `kdf`, `hkdf`, `aes`, `vault-key` (written with B1 to B4)

### Skills used

- None for writing the tests. `code-reviewer` runs next, before the phase B PR.

### Exact actions

1. Check the existing tests against the three requirements.
2. Add `tests/unit/crypto-chain.test.ts`: fixed values for password to auth key, stored vault key and stored item.
3. Change the code on purpose to confirm the tests fail, then restore it.
4. Tick B5. No change to `src/`.

### Acceptance criteria

- [x] Known values: Argon2id and AES-GCM published vectors, HKDF against Node, and the fixed chain
- [x] Wrong password or key fails
- [x] Tampered ciphertext, tag, IV and wrapped key fail
- [x] A change to a purpose string, normalization or default settings makes a test fail
- [x] `npm test`, `lint`, `typecheck` pass

## Step B5 result

**Gap found:** nothing pinned the whole chain, so a format change could have locked users out with all tests passing. `crypto-chain.test.ts` (4 tests) closes it. Reference values were made with Node's `crypto`, not with the helpers.

**Note:** if a test in that file fails, do not update the values: existing accounts depend on them.

**Not measured:** no coverage percentage (no coverage tool is installed). Gaps were checked by reading and by breaking the code.

**Next:** `code-reviewer` run on phase B, then the PR into `develop`. Not started.
