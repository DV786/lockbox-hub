import { createDecipheriv } from "node:crypto";
import { describe, expect, it } from "vitest";
import { decrypt, encrypt } from "@/lib/crypto/aes";

const hex = (b: Uint8Array) => Buffer.from(b).toString("hex");
const bytes = (h: string) => new Uint8Array(Buffer.from(h, "hex"));
const rawKey = new Uint8Array(32).fill(5);
const importKey = (raw: Uint8Array<ArrayBuffer>) =>
  crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);

const item = JSON.stringify({ name: "Bank", url: "https://example.com", username: "me", password: "pässwörd 🔑" });

describe("AES-256-GCM", () => {
  it("decrypts the published AES-256-GCM test vector", async () => {
    // GCM specification (McGrew and Viega), test case 14: zero key, IV and 16-byte block.
    const key = await importKey(new Uint8Array(32));
    const out = await decrypt(key, {
      ciphertext: bytes("cea7403d4d606b6e074ec5d3baf39d18d0d1c8a799996bf0265b98b5d48ab919"),
      iv: new Uint8Array(12),
    });
    expect(out).toBe("\0".repeat(16));
  });

  it("returns the same text after a round trip, including non-ASCII and empty", async () => {
    const key = await importKey(rawKey);
    for (const text of [item, ""]) {
      expect(await decrypt(key, await encrypt(key, text))).toBe(text);
    }
  });

  it("produces output that a second implementation can read", async () => {
    const { ciphertext, iv } = await encrypt(await importKey(rawKey), item);
    const decipher = createDecipheriv("aes-256-gcm", rawKey, iv);
    decipher.setAuthTag(ciphertext.slice(-16));
    const out = Buffer.concat([decipher.update(ciphertext.slice(0, -16)), decipher.final()]);
    expect(out.toString("utf8")).toBe(item);
  });

  it("uses a fresh 12-byte IV for every call", async () => {
    const key = await importKey(rawKey);
    const [a, b] = [await encrypt(key, item), await encrypt(key, item)];
    expect(a.iv).toHaveLength(12);
    expect(hex(a.iv)).not.toBe(hex(b.iv));
    expect(hex(a.ciphertext)).not.toBe(hex(b.ciphertext));
    expect(Buffer.from(a.ciphertext).includes("Bank")).toBe(false);
  });

  it("fails with the wrong key", async () => {
    const sealed = await encrypt(await importKey(rawKey), item);
    await expect(decrypt(await importKey(new Uint8Array(32).fill(6)), sealed)).rejects.toThrow();
  });

  it("fails when the ciphertext, tag or IV is changed", async () => {
    const key = await importKey(rawKey);
    const sealed = await encrypt(key, item);
    const flip = (b: Uint8Array, i: number) => b.map((v, n) => (n === i ? v ^ 1 : v));
    const changed = [
      { ...sealed, ciphertext: flip(sealed.ciphertext, 0) },
      { ...sealed, ciphertext: flip(sealed.ciphertext, sealed.ciphertext.length - 1) },
      { ...sealed, ciphertext: sealed.ciphertext.slice(0, -1) },
      { ...sealed, iv: flip(sealed.iv, 0) },
    ];
    for (const bad of changed) await expect(decrypt(key, bad)).rejects.toThrow();
  });
});
