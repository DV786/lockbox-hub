// Fixed values for the whole key chain. If one of these tests fails, the change would lock existing
// users out of their vaults: do not update the values to make it pass.
// The long hex strings are test values made from a sample password, not real credentials, so they
// are marked ggignore for the GitGuardian secret scanner.
import { describe, expect, it } from "vitest";
import { DEFAULT_KDF_PARAMS } from "@/lib/crypto/config";
import { decrypt } from "@/lib/crypto/aes";
import { splitMasterKey } from "@/lib/crypto/hkdf";
import { deriveMasterKey } from "@/lib/crypto/kdf";
import { unwrapVaultKey } from "@/lib/crypto/vault-key";

const bytes = (h: string) => new Uint8Array(Buffer.from(h, "hex"));
const hex = (b: Uint8Array) => Buffer.from(b).toString("hex");

// Password "browser-check", salt of sixteen 7s, default settings. The same master key came out of a
// real Chromium run (step B1).
const MASTER = "a20695b1bd5423904a5bb466e0fbb40fea6d21b689fe6415c6320871d0a3b07d"; // ggignore
// The values below were made with Node's own crypto module, not with these helpers.
const AUTH_KEY = "00f1e1978d4b332906eedd17b756cdb0cc9cdf338c957d1f1b7002efd7cd84b1"; // ggignore
const WRAPPED_VAULT_KEY =
  "090909090909090909090909a1030ee6da5bb28faec56bdbe37457cab77ebd3cdb949aa0445ae2d3484bc7b50270147cdd4730b04a1eb2e22d73a90f"; // ggignore
const ITEM = {
  ciphertext: bytes(
    "2ac2ba9d1902c987f9eca623334f1f6d3e4264c17ccf967fd68efc439f4028911d5e80689de6a8ae268e81444a68e3f0c3574e59bf3581", // ggignore
  ),
  iv: new Uint8Array(12).fill(10),
};

const login = async (password: string) =>
  splitMasterKey(await deriveMasterKey(password, new Uint8Array(16).fill(7), DEFAULT_KDF_PARAMS));

describe("crypto key chain", () => {
  it("turns a password into the same master key and auth key as before", async () => {
    const master = await deriveMasterKey("browser-check", new Uint8Array(16).fill(7), DEFAULT_KDF_PARAMS);
    expect(hex(master)).toBe(MASTER);
    expect(hex((await splitMasterKey(master)).authKey)).toBe(AUTH_KEY);
  });

  it("still normalizes the password the same way (Unicode NFC)", async () => {
    // Composed e-acute, a "fi" ligature and a superscript 2: other normalization forms change these.
    const { authKey } = await login("caf\u00e9 \ufb01\u00b2");
    expect(hex(authKey)).toBe("b4438b6d6cb6974e80f4bcb4374dfd5492156af1f47a5100c74eff149a893318"); // ggignore
  });

  it("still opens a stored vault key and item", async () => {
    const vaultKey = await unwrapVaultKey((await login("browser-check")).wrapKey, bytes(WRAPPED_VAULT_KEY));
    expect(await decrypt(vaultKey, ITEM)).toBe('{"name":"Bank","password":"pässwörd"}');
  });

  it("does not open the vault with a wrong password", async () => {
    const { authKey, wrapKey } = await login("Browser-check");
    expect(hex(authKey)).not.toBe(AUTH_KEY);
    await expect(unwrapVaultKey(wrapKey, bytes(WRAPPED_VAULT_KEY))).rejects.toThrow();
  });
});
