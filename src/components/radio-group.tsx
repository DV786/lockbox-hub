import { cardClass } from "./classes";

// docs/V1/UI_DESIGN.md 5: a fieldset with a legend, and clickable labels.
export function RadioGroup<T extends string>({
  legend,
  help,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  help?: string;
  name: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset aria-describedby={help ? `${name}-help` : undefined} className={`${cardClass} px-5 py-4`}>
      {/* Floated, so the legend sits inside the card instead of on its edge. */}
      <legend className="float-left w-full font-medium">{legend}</legend>
      {help && (
        <p id={`${name}-help`} className="text-sm text-text-muted">
          {help}
        </p>
      )}
      <div className="clear-both flex flex-wrap gap-x-8">
      {options.map((option) => (
        // The whole label is the 44px target.
        <label key={option.value} className="flex min-h-11 cursor-pointer items-center gap-3">
          <input
            type="radio"
            name={name}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="size-5 shrink-0"
          />
          {option.label}
        </label>
      ))}
      </div>
    </fieldset>
  );
}
