import { hkdfSync, webcrypto } from "node:crypto";
import { describe, expect, it } from "vitest";
import { splitMasterKey } from "@/lib/crypto/hkdf";

const hex = (b: ArrayBuffer | Uint8Array) => Buffer.from(b as Uint8Array).toString("hex");
const master = new Uint8Array(32).fill(3);
// A second HKDF implementation (OpenSSL through Node), to check ours against.
const expected = (purpose: string) =>
  new Uint8Array(hkdfSync("sha256", master, new Uint8Array(0), purpose, 32));

// AES-GCM output for a fixed message: equal output means equal key.
const seal = async (key: webcrypto.CryptoKey) => {
  const target = await crypto.subtle.importKey("raw", new Uint8Array(32), "AES-GCM", true, ["encrypt"]);
  return hex(await crypto.subtle.wrapKey("raw", target, key, { name: "AES-GCM", iv: new Uint8Array(12) }));
};

describe("HKDF key split", () => {
  it("derives the auth key with purpose 'auth'", async () => {
    const { authKey } = await splitMasterKey(master);
    expect(authKey).toHaveLength(32);
    expect(hex(authKey)).toBe(hex(expected("auth")));
  });

  it("derives the wrap key with purpose 'wrap'", async () => {
    const { wrapKey } = await splitMasterKey(master);
    const reference = await crypto.subtle.importKey("raw", expected("wrap"), "AES-GCM", false, ["wrapKey"]);
    expect(await seal(wrapKey)).toBe(await seal(reference));
  });

  it("keeps the wrap key non-extractable and limited to wrapping", async () => {
    const { wrapKey } = await splitMasterKey(master);
    expect(wrapKey.extractable).toBe(false);
    expect(wrapKey.algorithm).toEqual({ name: "AES-GCM", length: 256 });
    expect([...wrapKey.usages].sort()).toEqual(["unwrapKey", "wrapKey"]);
  });

  it("gives independent keys that change with the master key, without changing the input", async () => {
    const { authKey } = await splitMasterKey(master);
    expect(hex(authKey)).not.toBe(hex(expected("wrap")));
    expect(hex(authKey)).not.toBe(hex(master));
    expect(hex((await splitMasterKey(new Uint8Array(32).fill(4))).authKey)).not.toBe(hex(authKey));
    expect(hex(master)).toBe("03".repeat(32));
  });

  it("rejects a master key of the wrong length", async () => {
    await expect(splitMasterKey(new Uint8Array(16))).rejects.toThrow("wrong length");
  });
});
