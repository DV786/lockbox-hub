import { afterEach, describe, expect, it, vi } from "vitest";
import { CHARACTER_SETS, generatePassword } from "@/lib/generator/password";

const sets = Object.values(CHARACTER_SETS);
const all = sets.join("");
const many = () => Array.from({ length: 2000 }, generatePassword);

afterEach(() => vi.restoreAllMocks());

describe("password generator", () => {
  it("uses the agreed symbols, with no character listed twice", () => {
    expect(CHARACTER_SETS.symbols).toBe("!@#$%^&*()-_=+[]{};:,.?");
    expect(new Set(all).size).toBe(all.length);
  });

  it("makes 20 allowed characters with at least one of each type", () => {
    for (const password of many()) {
      expect(password).toHaveLength(20);
      expect([...password].every((c) => all.includes(c))).toBe(true);
      for (const set of sets) expect([...password].some((c) => set.includes(c))).toBe(true);
    }
  });

  it("uses every character and does not repeat passwords", () => {
    const passwords = many();
    expect(new Set(passwords).size).toBe(passwords.length);
    expect(new Set(passwords.join("")).size).toBe(all.length);
  });

  it("takes its randomness from crypto.getRandomValues, not Math.random", () => {
    const secure = vi.spyOn(crypto, "getRandomValues");
    const insecure = vi.spyOn(Math, "random");
    generatePassword();
    expect(secure).toHaveBeenCalled();
    expect(insecure).not.toHaveBeenCalled();
  });

  it("throws away random values that would cause modulo bias", () => {
    const real = crypto.getRandomValues.bind(crypto);
    let calls = 0;
    // The first value is the highest possible, which lies in the incomplete last block.
    vi.spyOn(crypto, "getRandomValues").mockImplementation((array) => {
      if (calls++ === 0) (array as unknown as Uint32Array)[0] = 0xffffffff;
      else real(array as unknown as Uint32Array<ArrayBuffer>);
      return array;
    });
    generatePassword();
    expect(calls).toBeGreaterThan(20);
  });
});
