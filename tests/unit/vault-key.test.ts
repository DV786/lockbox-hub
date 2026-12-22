import { createDecipheriv, hkdfSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import { decrypt, encrypt } from "@/lib/crypto/aes";
import { splitMasterKey } from "@/lib/crypto/hkdf";
import { createVaultKey, unwrapVaultKey } from "@/lib/crypto/vault-key";

const master = new Uint8Array(32).fill(3);
const hex = (b: Uint8Array) => Buffer.from(b).toString("hex");
const wrapKeyFor = async (m: Uint8Array) => (await splitMasterKey(m)).wrapKey;

describe("vault key", () => {
  it("is unwrapped at the next login and reads what was saved at sign up", async () => {
    const { vaultKey, wrappedVaultKey } = await createVaultKey(await wrapKeyFor(master));
    const saved = await encrypt(vaultKey, "secret item");
    // A later session derives the wrap key again from the same master key.
    const unwrapped = await unwrapVaultKey(await wrapKeyFor(master), wrappedVaultKey);
    expect(await decrypt(unwrapped, saved)).toBe("secret item");
  });

  it("stores 60 bytes: IV, encrypted 32-byte key, tag", async () => {
    const { vaultKey, wrappedVaultKey } = await createVaultKey(await wrapKeyFor(master));
    expect(wrappedVaultKey).toHaveLength(60);

    // Open it with Node, using the documented layout, and check it is the key that encrypts items.
    const wrapRaw = new Uint8Array(hkdfSync("sha256", master, new Uint8Array(0), "wrap", 32));
    const decipher = createDecipheriv("aes-256-gcm", wrapRaw, wrappedVaultKey.subarray(0, 12));
    decipher.setAuthTag(wrappedVaultKey.subarray(44));
    const raw = new Uint8Array(Buffer.concat([decipher.update(wrappedVaultKey.subarray(12, 44)), decipher.final()]));
    expect(raw).toHaveLength(32);

    const same = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
    expect(await decrypt(same, await encrypt(vaultKey, "check"))).toBe("check");
  });

  it("makes a different key and IV every time", async () => {
    const wrapKey = await wrapKeyFor(master);
    const [a, b] = [await createVaultKey(wrapKey), await createVaultKey(wrapKey)];
    expect(hex(a.wrappedVaultKey.subarray(0, 12))).not.toBe(hex(b.wrappedVaultKey.subarray(0, 12)));
    await expect(decrypt(b.vaultKey, await encrypt(a.vaultKey, "x"))).rejects.toThrow();
  });

  it("returns keys that cannot be read and only encrypt and decrypt", async () => {
    const wrapKey = await wrapKeyFor(master);
    const created = await createVaultKey(wrapKey);
    for (const key of [created.vaultKey, await unwrapVaultKey(wrapKey, created.wrappedVaultKey)]) {
      expect(key.extractable).toBe(false);
      expect([...key.usages].sort()).toEqual(["decrypt", "encrypt"]);
    }
  });

  it("fails with another master key, changed bytes or a wrong length", async () => {
    const wrapKey = await wrapKeyFor(master);
    const { wrappedVaultKey } = await createVaultKey(wrapKey);
    const other = await wrapKeyFor(new Uint8Array(32).fill(4));
    await expect(unwrapVaultKey(other, wrappedVaultKey)).rejects.toThrow();
    for (const i of [0, 20, 59]) {
      const changed = wrappedVaultKey.slice();
      changed[i] ^= 1;
      await expect(unwrapVaultKey(wrapKey, changed)).rejects.toThrow();
    }
    await expect(unwrapVaultKey(wrapKey, wrappedVaultKey.slice(0, 59))).rejects.toThrow("wrong length");
  });
});
