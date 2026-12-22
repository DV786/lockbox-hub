// Statistical checks. The limits are 6 standard deviations wide, so real randomness practically
// never fails them, while a skewed generator does.
import { describe, expect, it } from "vitest";
import { CHARACTER_SETS, DEFAULT_OPTIONS, generatePassword, type CharacterType } from "@/lib/generator/password";

const types = Object.keys(CHARACTER_SETS) as CharacterType[];

// Is a count of "hits out of total" close enough to the expected probability p?
function expectAbout(hits: number, total: number, p: number) {
  const spread = 6 * Math.sqrt(total * p * (1 - p));
  expect(hits).toBeGreaterThan(total * p - spread);
  expect(hits).toBeLessThan(total * p + spread);
}

describe("password generator randomness", () => {
  it.each(types)("picks every %s character about equally often", (type) => {
    const none = { uppercase: false, lowercase: false, numbers: false, symbols: false };
    // One type only, so the "at least one of each" rule does not affect the odds.
    const text = Array.from({ length: 2000 }, () => generatePassword({ ...none, length: 64, [type]: true })).join("");
    const set = CHARACTER_SETS[type];
    for (const char of set) expectAbout(text.split(char).length - 1, text.length, 1 / set.length);
  });

  it("puts no character type in a favoured position", () => {
    const passwords = Array.from({ length: 6000 }, () => generatePassword({ ...DEFAULT_OPTIONS, length: 8 }));
    for (const type of types) {
      const counts = Array.from(
        { length: 8 },
        (_, position) => passwords.filter((p) => CHARACTER_SETS[type].includes(p[position])).length,
      );
      const share = counts.reduce((a, b) => a + b) / (passwords.length * 8);
      for (const count of counts) expectAbout(count, passwords.length, share);
    }
  });
});
