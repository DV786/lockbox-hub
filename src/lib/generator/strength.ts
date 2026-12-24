// How hard a generated password is to guess (docs/V1/UI_DESIGN.md 4.9).
import "client-only";

import { CHARACTER_SETS, type CharacterType, type GeneratorOptions } from "./password";

export function strength(options: Readonly<GeneratorOptions>) {
  const pool = (Object.keys(CHARACTER_SETS) as CharacterType[])
    .filter((type) => options[type])
    .reduce((size, type) => size + CHARACTER_SETS[type].length, 0);
  const bits = options.length * Math.log2(pool);
  return bits >= 100 ? "Very strong" : bits >= 60 ? "Strong" : "Weak";
}
