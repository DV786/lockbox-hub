import type { ComponentProps } from "react";

// docs/V1/UI_DESIGN.md 5. Other variants are added by the screens that need them.
const variants = {
  primary: "bg-primary text-primary-text",
  secondary: "border border-border-input",
  danger: "border border-danger bg-danger-bg text-danger",
  quiet: "text-text-muted hover:text-text",
  dangerText: "text-danger",
} as const;

export const buttonClass = (variant: keyof typeof variants = "primary", fullWidth = true) =>
  `inline-flex min-h-11 ${fullWidth ? "w-full" : ""} cursor-pointer items-center justify-center gap-2 rounded-lg px-4 font-medium disabled:cursor-default disabled:opacity-70 aria-disabled:cursor-default aria-disabled:opacity-70 ${variants[variant]}`;

export function Button({
  variant,
  loading = false,
  children,
  onClick,
  "aria-disabled": ariaDisabled,
  fullWidth,
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: keyof typeof variants; loading?: boolean; fullWidth?: boolean }) {
  // Not the disabled attribute, which would drop the keyboard focus. The click is cancelled instead, and with it
  // the submit, including one made with Enter in a field.
  const off = loading || Boolean(ariaDisabled);

  return (
    <button
      {...props}
      aria-disabled={off || undefined}
      onClick={off ? (event) => event.preventDefault() : onClick}
      className={`${buttonClass(variant, fullWidth)} ${className}`}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
        />
      )}
      {children}
    </button>
  );
}
