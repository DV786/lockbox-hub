// Browser only: generated passwords are never made or seen by the server (docs/UI_DESIGN.md 4.9).
import "client-only";

export const CHARACTER_SETS = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?",
} as const;

export const DEFAULT_LENGTH = 20;

// A uniform number from 0 to max - 1. Taking "value % max" alone would favour small numbers,
// so values from the incomplete last block are thrown away.
function randomBelow(max: number): number {
  const limit = 2 ** 32 - (2 ** 32 % max);
  const value = new Uint32Array(1);
  do crypto.getRandomValues(value);
  while (value[0] >= limit);
  return value[0] % max;
}

export function generatePassword(): string {
  const sets = Object.values(CHARACTER_SETS);
  const all = sets.join("");
  // Start again until every type is present. Fixing up single positions instead would make
  // some passwords more likely than others.
  for (;;) {
    const password = Array.from({ length: DEFAULT_LENGTH }, () => all[randomBelow(all.length)]).join("");
    if (sets.every((set) => [...password].some((c) => set.includes(c)))) return password;
  }
}
