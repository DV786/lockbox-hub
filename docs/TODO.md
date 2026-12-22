# TODO: Current step

## Step B4. Vault key creation and wrap/unwrap (browser)

### Goal

Browser-only helpers that make the random vault key, wrap it with the wrap key for storage, and unwrap it at login.

### Inputs

- `DESIGN.md` sections 3 (`wrapped_vault_key`), 4.1, 4.2, 4.3
- `hkdf.ts` (B2): the wrap key only allows wrap and unwrap
- User decision: the IV is stored inside `wrapped_vault_key` (no migration)

### Skills used

- `senior-architect` (checklist only): storage format and key extractability.
- `code-reviewer`: runs when phase B is complete, before its PR.

### Exact actions

1. Add `src/lib/crypto/vault-key.ts` using Web Crypto (no new package).
2. Record the 60-byte format in `DESIGN.md`.
3. Add unit tests: round trip, format, wrong wrap key, tampered data, key not extractable.
4. Tick B4. Do not add any screen or API (phase D).

### Acceptance criteria

- [x] A key wrapped at sign up unwraps with the same master key and reads saved data
- [x] The stored value is 60 bytes in the documented layout (checked with Node)
- [x] Another master key, changed bytes or a wrong length are rejected
- [x] The returned vault key is not extractable and only encrypts and decrypts
- [x] `npm test`, `lint`, `typecheck` pass

## Step B4 result

**Files:** `src/lib/crypto/vault-key.ts` (`createVaultKey`, `unwrapVaultKey`), `tests/unit/vault-key.test.ts` (5 tests). No new packages. `DESIGN.md` section 3 records the format.

**Note:** because the vault key cannot be read back out, a future "change master password" feature (not in v1) would need to unwrap it as extractable for that one operation.

**Not checked:** no real-browser run (Web Crypto is built in). `test:e2e` not run, since no page uses this code yet.

**Skills used (result):** `senior-architect` as a checklist. `code-reviewer` runs before the phase B PR.

**Next:** step B5 (check the crypto test coverage), then review and PR for phase B. Not started.
