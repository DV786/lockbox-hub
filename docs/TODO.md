# TODO: Current step

## Step B3. AES-256-GCM encrypt and decrypt helpers (browser)

### Goal

Browser-only helpers that encrypt a text (the item JSON) with the vault key and decrypt it again.

### Inputs

- `DESIGN.md` sections 3 (`vault_items`: `encrypted_payload`, `iv`), 4.1 and 4.4
- `src/lib/db/schema.ts`: both columns are bytes

### Skills used

- `senior-architect` (checklist only): what the ciphertext should be bound to.
- `code-reviewer`: runs when phase B is complete, before its PR.

### Exact actions

1. Add `src/lib/crypto/aes.ts` using Web Crypto (no new package): 12-byte random IV per call, 128-bit tag.
2. Add unit tests: published test vector, round trip, wrong key, tampered data, fresh IV.
3. Fix `DESIGN.md` section 3, which still said the master key encrypts the vault key.
4. Tick B3. Do not add vault key creation or wrapping (B4).

### Acceptance criteria

- [x] A published AES-256-GCM test vector decrypts, and Node can read the helper's output
- [x] Every call uses a fresh 12-byte IV
- [x] A wrong key, changed ciphertext, changed tag or changed IV is rejected
- [x] `npm test`, `lint`, `typecheck` pass

## Step B3 result

**Files:** `src/lib/crypto/aes.ts` (`encrypt`, `decrypt`), `tests/unit/aes.test.ts` (6 tests). No new packages. `DESIGN.md` section 3 now says the wrap key.

**Choice:** the ciphertext is not bound to an item or user id. All item fields are in one encrypted payload, and each user has their own vault key, so binding would add little protection.

**Not checked:** no real-browser run (Web Crypto is built in). `test:e2e` not run, since no page uses this code yet.

**Skills used (result):** `senior-architect` as a checklist. `code-reviewer` runs before the phase B PR.

**Next:** step B4 (vault key creation and wrap/unwrap). Not started.
