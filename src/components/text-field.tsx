import { useId, type ComponentProps, type ReactNode } from "react";

export type TextFieldProps = ComponentProps<"input"> & {
  label: string;
  error?: string;
  // A control inside the right edge of the input, such as show/hide.
  trailing?: ReactNode;
};

export function TextField({ label, error, trailing, className = "", ...props }: TextFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {/* With large text the trailing buttons move below the input. */}
      <div className="flex flex-wrap gap-2">
        <input
          {...props}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`min-h-11 min-w-0 flex-[1_1_7rem] rounded-lg border border-border-input bg-surface-2 px-3 aria-invalid:border-danger ${className}`}
        />
        {trailing}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-danger">
          <span aria-hidden="true">⚠ </span>
          {error}
        </p>
      )}
    </div>
  );
}
