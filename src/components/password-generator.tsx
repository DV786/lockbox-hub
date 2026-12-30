"use client";

import { useId, useState, type CSSProperties } from "react";
import {
  DEFAULT_OPTIONS,
  generatePassword,
  MAX_LENGTH,
  MIN_LENGTH,
  NO_TYPE_MESSAGE,
  type CharacterType,
  type GeneratorOptions,
} from "@/lib/generator/password";
import { strength } from "@/lib/generator/strength";
import { Button, buttonClass } from "./button";
import { Checkbox } from "./checkbox";
import { CopyButton } from "./copy-button";
import { inputClass } from "./classes";
import { Icon } from "./icon";

// Copy: docs/V1/UI_DESIGN.md 4.9.
const TYPES: [CharacterType, string][] = [
  ["uppercase", "Uppercase letters (A-Z)"],
  ["lowercase", "Lowercase letters (a-z)"],
  ["numbers", "Numbers (0-9)"],
  ["symbols", "Symbols (!@#$...)"],
];

const inRange = (length: number) => Number.isInteger(length) && length >= MIN_LENGTH && length <= MAX_LENGTH;

// Sits inside the login form, so no control here may submit it.
export function PasswordGenerator({ onUse }: { onUse: (password: string) => void }) {
  const [state, setState] = useState(() => ({ options: { ...DEFAULT_OPTIONS }, password: generatePassword() }));
  // The number box as typed: "1" on the way to "12" is not yet a length.
  const [typed, setTyped] = useState(String(DEFAULT_OPTIONS.length));
  // The type the user tried to switch off last.
  const [kept, setKept] = useState<CharacterType | null>(null);
  const { options, password } = state;
  const keptId = useId();

  const apply = (next: GeneratorOptions) => setState({ options: next, password: generatePassword(next) });

  function setLength(value: string) {
    setTyped(value);
    if (inRange(Number(value))) apply({ ...options, length: Number(value) });
  }

  function toggle(type: CharacterType, on: boolean) {
    const next = { ...options, [type]: on };
    if (!TYPES.some(([name]) => next[name])) return setKept(type);
    setKept(null);
    apply(next);
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-card">
      <div>
        <p className="rounded-lg border border-border-input bg-surface-2 p-3 font-mono break-all">
          <span className="sr-only">Generated password </span>
          <span data-testid="generated">{password}</span>
        </p>
        <p className="pt-1 text-sm text-text-muted">{strength(options)}</p>
      </div>

      {/* Each in its own box, so the second moves below when both do not fit (320px). */}
      <div className="flex flex-wrap gap-3">
        <div className="flex-auto">
        <button type="button" onClick={() => apply(options)} className={buttonClass("secondary")}>
          <Icon name="refresh" />
          Regenerate
        </button>
        </div>
        <div className="flex-auto">
        <CopyButton
          label="Copy"
          value={password}
          message="Password copied. It will be cleared from your clipboard in 30 seconds."
        />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <label className="flex min-h-11 min-w-0 flex-1 items-center gap-3 text-sm font-medium">
          Length
          <input
            type="range"
            min={MIN_LENGTH}
            max={MAX_LENGTH}
            value={options.length}
            onChange={(event) => setLength(event.target.value)}
            style={{ "--fill": `${((options.length - MIN_LENGTH) / (MAX_LENGTH - MIN_LENGTH)) * 100}%` } as CSSProperties}
            className="h-11 min-w-0 flex-1"
          />
        </label>
        <input
          type="number"
          aria-label="Length"
          min={MIN_LENGTH}
          max={MAX_LENGTH}
          value={typed}
          onChange={(event) => setLength(event.target.value)}
          // Leaving the box puts back the length in use.
          onBlur={() => setTyped(String(options.length))}
          onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
          className={`${inputClass} w-20`}
        />
      </div>

      <fieldset>
        <legend className="sr-only">Character types</legend>
        {TYPES.map(([type, label]) => (
          <div key={type}>
            <Checkbox
              label={label}
              checked={options[type]}
              aria-describedby={kept === type ? keptId : undefined}
              onChange={(event) => toggle(type, event.target.checked)}
            />
            {kept === type && (
              <p id={keptId} role="alert" className="text-sm text-danger">
                {NO_TYPE_MESSAGE}
              </p>
            )}
          </div>
        ))}
      </fieldset>

      <Button type="button" onClick={() => onUse(password)}>
        Use this password
      </Button>
    </div>
  );
}
