# TODO: Current step

## Step B1. Argon2id key derivation helper (browser)

### Goal

A browser-only helper that turns the master password and a per-user salt into the 256-bit master key.

### Inputs

- `DESIGN.md` sections 2, 3 (`kdf_salt`, `kdf_params`) and 4.1, 4.7
- User decisions: library `hash-wasm`; default 64 MiB, 3 passes, parallelism 1

### Skills used

- `senior-architect` (checklist only): library and cost setting trade-offs.
- `code-reviewer`: runs when phase B is complete, before its PR.

### Exact actions

1. Add `hash-wasm` and `client-only`.
2. Add `src/lib/crypto/config.ts` (settings, shared with the server) and `src/lib/crypto/kdf.ts` (browser only).
3. Allow WebAssembly in the CSP (`'wasm-unsafe-eval'`), and update its test.
4. Add unit tests, and check the helper once in a real browser under the production CSP (temporary page, then deleted).
5. Tick B1. Do not add HKDF, AES or any screen (B2 onward).

### Acceptance criteria

- [x] Default settings are 64 MiB, 3 passes, parallelism 1, and give a 32-byte key
- [x] Weaker or missing settings and short salts are rejected
- [x] The Argon2id reference test vector matches
- [x] Works in a real browser under the production CSP, with the same key as Node
- [x] `npm test`, `lint`, `typecheck`, `test:e2e` pass

## Step B1 result

**Files:** `src/lib/crypto/config.ts`, `src/lib/crypto/kdf.ts` (`generateSalt`, `deriveMasterKey`), `tests/unit/kdf.test.ts` (6 tests). `src/proxy.ts` now allows `'wasm-unsafe-eval'`.

**Added beyond the plain helper (safety):**
- The browser refuses settings below 19 MiB / 2 passes, so a tampered server response cannot weaken the key.
- The password is normalized (Unicode NFC) before derivation. This cannot change after accounts exist.

**Checked in the browser:** blocked without the CSP change; with it, the key matched Node (about 280 ms on this PC).

**Skills used (result):** `senior-architect` as a checklist. `code-reviewer` runs before the phase B PR.

**Note:** `npm audit` shows 4 moderate warnings for an old `esbuild` inside `drizzle-kit` (development only). Left as is.

**Next:** step B2 (HKDF split into auth key and wrap key). Not started.
