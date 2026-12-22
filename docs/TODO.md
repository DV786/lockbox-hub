# TODO: Current step

## Step B2. HKDF split into auth key and wrap key (browser)

### Goal

A browser-only helper that turns the 256-bit master key into two independent keys: the auth key (sent to the server) and the wrap key (never leaves the browser).

### Inputs

- `DESIGN.md` section 4.1: HKDF, purposes "auth" and "wrap"
- `src/lib/crypto/kdf.ts` (B1)

### Skills used

- `senior-architect` (checklist only): the form of each output key.
- `code-reviewer`: runs when phase B is complete, before its PR.

### Exact actions

1. Add `src/lib/crypto/hkdf.ts` using Web Crypto (no new package).
2. HKDF-SHA-256, empty salt (the master key is already salted by Argon2id), info "auth" or "wrap".
3. Add unit tests that compare against a second implementation (Node `crypto`).
4. Tick B2. Do not add AES or vault key helpers (B3, B4).

### Acceptance criteria

- [x] Both keys are 256-bit and match Node's HKDF for the purposes "auth" and "wrap"
- [x] The wrap key is not extractable and can only wrap and unwrap
- [x] A master key of the wrong length is rejected
- [x] `npm test`, `lint`, `typecheck` pass

## Step B2 result

**Files:** `src/lib/crypto/hkdf.ts` (`splitMasterKey`), `tests/unit/hkdf.test.ts` (5 tests). No new packages.

**Choices:**
- The auth key is returned as bytes, because it is sent to the server.
- The wrap key is a non-extractable `CryptoKey`. B4 uses it to wrap and unwrap the vault key.
- The purpose strings "auth" and "wrap" cannot change once accounts exist.

**Not checked:** no real-browser run; Web Crypto is built in and needs no CSP change. `test:e2e` not run, since no page uses this code yet.

**Skills used (result):** `senior-architect` as a checklist. `code-reviewer` runs before the phase B PR.

**Next:** step B3 (AES-256-GCM encrypt and decrypt). Not started.
