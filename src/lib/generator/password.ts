// Browser only: generated passwords are never made or seen by the server (docs/V1/UI_DESIGN.md 4.9).
import "client-only";

export const CHARACTER_SETS = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?",
} as const;

export type CharacterType = keyof typeof CHARACTER_SETS;
export type GeneratorOptions = { length: number } & Record<CharacterType, boolean>;

export const MIN_LENGTH = 8;
export const MAX_LENGTH = 64;
export const DEFAULT_OPTIONS: Readonly<GeneratorOptions> = {
  length: 20,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
};

// Text from docs/V1/UI_DESIGN.md 4.9.
export const NO_TYPE_MESSAGE = "Keep at least one option on.";

// A uniform number from 0 to max - 1. Taking "value % max" alone would favour small numbers,
// so values from the incomplete last block are thrown away.
function randomBelow(max: number): number {
  const limit = 2 ** 32 - (2 ** 32 % max);
  const value = new Uint32Array(1);
  do crypto.getRandomValues(value);
  while (value[0] >= limit);
  return value[0] % max;
}

export function generatePassword(options: Readonly<GeneratorOptions> = DEFAULT_OPTIONS): string {
  const { length } = options;
  if (!Number.isInteger(length) || length < MIN_LENGTH || length > MAX_LENGTH) {
    throw new Error(`Length must be a whole number from ${MIN_LENGTH} to ${MAX_LENGTH}.`);
  }
  const sets = (Object.keys(CHARACTER_SETS) as CharacterType[])
    .filter((type) => options[type])
    .map((type) => CHARACTER_SETS[type]);
  if (sets.length === 0) throw new Error(NO_TYPE_MESSAGE);

  const all = sets.join("");
  // Start again until every chosen type is present. Fixing up single positions instead would
  // make some passwords more likely than others.
  for (;;) {
    const password = Array.from({ length }, () => all[randomBelow(all.length)]).join("");
    if (sets.every((set) => [...password].some((c) => set.includes(c)))) return password;
  }
}
