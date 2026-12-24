import { describe, expect, it, vi } from "vitest";

vi.mock("client-only", () => ({}));
const { DEFAULT_OPTIONS } = await import("@/lib/generator/password");
const { strength } = await import("@/lib/generator/strength");

const digits = { length: 8, uppercase: false, lowercase: false, numbers: true, symbols: false };

describe("strength", () => {
  it.each([
    [digits, "Weak"],
    [{ ...DEFAULT_OPTIONS, length: 8 }, "Weak"],
    // 18 digits are 59.8 bits, 19 are 63.1.
    [{ ...digits, length: 18 }, "Weak"],
    [{ ...digits, length: 19 }, "Strong"],
    // 15 of all characters are 96 bits, 16 are 102.5.
    [{ ...DEFAULT_OPTIONS, length: 15 }, "Strong"],
    [{ ...DEFAULT_OPTIONS, length: 16 }, "Very strong"],
    [DEFAULT_OPTIONS, "Very strong"],
  ])("rates %o as %s", (options, label) => {
    expect(strength(options)).toBe(label);
  });
});
