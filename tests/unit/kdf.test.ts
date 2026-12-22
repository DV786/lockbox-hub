import { argon2id } from "hash-wasm";
import { describe, expect, it } from "vitest";
import { DEFAULT_KDF_PARAMS, MAX_KDF_PARAMS, MIN_KDF_PARAMS } from "@/lib/crypto/config";
import { deriveMasterKey, generateSalt } from "@/lib/crypto/kdf";

const hex = (b: Uint8Array) => Buffer.from(b).toString("hex");
const salt = new Uint8Array(16).fill(7);
// The weakest allowed settings, to keep the tests fast.
const fast = MIN_KDF_PARAMS;

describe("Argon2id key derivation", () => {
  it("matches the Argon2id test vector of the reference implementation", async () => {
    // phc-winner-argon2, src/test.c: v=19, t=2, m=2^16 KiB, p=1
    const out = await argon2id({
      password: "password",
      salt: "somesalt",
      memorySize: 65536,
      iterations: 2,
      parallelism: 1,
      hashLength: 32,
      outputType: "hex",
    });
    expect(out).toBe("09316115d5cf24ed5a15a31a3ba326e5cf32edc24702987c02b6566f61913cf7");
  });

  it("has defaults of 64 MiB, 3 passes, parallelism 1, within the allowed range", async () => {
    expect(DEFAULT_KDF_PARAMS).toEqual({ memoryKiB: 65536, iterations: 3, parallelism: 1 });
    expect(await deriveMasterKey("correct horse", salt, DEFAULT_KDF_PARAMS)).toHaveLength(32);
  });

  it("is repeatable, and changes with the password, salt or settings", async () => {
    const base = hex(await deriveMasterKey("secret", salt, fast));
    expect(hex(await deriveMasterKey("secret", salt, fast))).toBe(base);
    expect(hex(await deriveMasterKey("Secret", salt, fast))).not.toBe(base);
    expect(hex(await deriveMasterKey("secret", new Uint8Array(16).fill(8), fast))).not.toBe(base);
    expect(hex(await deriveMasterKey("secret", salt, { ...fast, iterations: 3 }))).not.toBe(base);
  });

  it("gives one key for both Unicode forms of the same password", async () => {
    const composed = "caf\u00e9";
    const decomposed = "cafe\u0301";
    expect(composed).not.toBe(decomposed);
    expect(hex(await deriveMasterKey(composed, salt, fast))).toBe(
      hex(await deriveMasterKey(decomposed, salt, fast)),
    );
  });

  it("rejects weak or missing settings and short salts", async () => {
    const weak = [
      { ...fast, memoryKiB: 1024 },
      { ...fast, iterations: 1 },
      { ...fast, parallelism: 0 },
      { memoryKiB: 65536 } as typeof fast,
    ];
    for (const params of weak) {
      await expect(deriveMasterKey("secret", salt, params)).rejects.toThrow("too weak");
    }
    await expect(deriveMasterKey("secret", new Uint8Array(8), fast)).rejects.toThrow("Salt");
  });

  it("rejects settings above the maximum before doing any work", async () => {
    expect(MAX_KDF_PARAMS).toEqual({ memoryKiB: 1048576, iterations: 10, parallelism: 4 });
    for (const key of ["memoryKiB", "iterations", "parallelism"] as const) {
      const params = { ...fast, [key]: MAX_KDF_PARAMS[key] + 1 };
      await expect(deriveMasterKey("secret", salt, params)).rejects.toThrow("too high");
    }
    expect(await deriveMasterKey("secret", salt, { ...fast, iterations: 10 })).toHaveLength(32);
  });

  it("generates a fresh 16-byte salt each time", () => {
    const a = generateSalt();
    expect(a).toHaveLength(16);
    expect(hex(a)).not.toBe(hex(generateSalt()));
  });
});
