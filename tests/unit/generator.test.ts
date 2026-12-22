import { afterEach, describe, expect, it, vi } from "vitest";
import { CHARACTER_SETS, DEFAULT_OPTIONS, generatePassword, type CharacterType } from "@/lib/generator/password";

const sets = Object.values(CHARACTER_SETS);
const all = sets.join("");
const many = () => Array.from({ length: 2000 }, () => generatePassword());

afterEach(() => vi.restoreAllMocks());

const types = Object.keys(CHARACTER_SETS) as CharacterType[];
// All 15 ways of ticking at least one of the four boxes.
const selections = Array.from({ length: 15 }, (_, i) => types.filter((_, bit) => (i + 1) & (1 << bit)));
const only = (chosen: CharacterType[], length: number) => ({
  length,
  uppercase: chosen.includes("uppercase"),
  lowercase: chosen.includes("lowercase"),
  numbers: chosen.includes("numbers"),
  symbols: chosen.includes("symbols"),
});

describe("password generator", () => {
  it("has a default of 20 characters with all four types", () => {
    expect(DEFAULT_OPTIONS).toEqual(only(types, 20));
  });

  it("makes every length from 8 to 64", () => {
    for (let length = 8; length <= 64; length++) {
      expect(generatePassword(only(types, length))).toHaveLength(length);
    }
  });

  it("uses only the chosen types, and each of them, for every selection", () => {
    for (const chosen of selections) {
      const allowed = chosen.map((type) => CHARACTER_SETS[type]).join("");
      for (let i = 0; i < 200; i++) {
        const password = [...generatePassword(only(chosen, 8))];
        expect(password.every((c) => allowed.includes(c))).toBe(true);
        for (const type of chosen) expect(password.some((c) => CHARACTER_SETS[type].includes(c))).toBe(true);
      }
    }
  });

  it("refuses an empty selection", () => {
    expect(() => generatePassword(only([], 20))).toThrow("Keep at least one option on.");
  });

  it("refuses a length outside 8 to 64 or not a whole number", () => {
    for (const length of [0, 7, 65, -20, 20.5, NaN, Infinity, "20" as unknown as number]) {
      expect(() => generatePassword(only(types, length))).toThrow("Length must be");
    }
  });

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
