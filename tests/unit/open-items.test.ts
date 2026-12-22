import { describe, expect, it, vi } from "vitest";
import { encrypt } from "@/lib/crypto/aes";

vi.mock("client-only", () => ({}));
const { openItems } = await import("@/lib/vault/open-items");

const newKey = () => crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
const toBase64 = (bytes: Uint8Array) => Buffer.from(bytes).toString("base64");

async function stored(key: CryptoKey, id: string, payload: unknown) {
  const { ciphertext, iv } = await encrypt(key, JSON.stringify(payload));
  return { id, encryptedPayload: toBase64(ciphertext), iv: toBase64(iv) };
}

describe("openItems", () => {
  it("sorts by name, keeps only name and website, and puts unreadable items last", async () => {
    const key = await newKey();
    const items = [
      await stored(await newKey(), "other-key", { name: "A" }),
      await stored(key, "b", { name: "bank", url: "https://bank.example", username: "u", password: "p" }),
      await stored(key, "no-name", { url: "x" }),
      await stored(key, "a", { name: "Apple" }),
    ];

    expect(await openItems(key, items)).toEqual([
      { id: "a", name: "Apple", url: "" },
      { id: "b", name: "bank", url: "https://bank.example" },
      { id: "other-key", name: null, url: "" },
      { id: "no-name", name: null, url: "" },
    ]);
  });
});
