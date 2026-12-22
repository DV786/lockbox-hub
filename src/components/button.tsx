import type { ComponentProps } from "react";

// docs/UI_DESIGN.md 5. Other variants are added by the screens that need them.
const variants = {
  primary: "bg-primary text-primary-text",
  secondary: "border border-border-input",
  danger: "bg-danger-bg text-danger",
  dangerText: "text-danger",
} as const;

export const buttonClass = (variant: keyof typeof variants = "primary", fullWidth = true) =>
  `inline-flex min-h-11 ${fullWidth ? "w-full" : ""} cursor-pointer items-center justify-center gap-2 rounded-lg px-4 font-medium disabled:cursor-default disabled:opacity-70 ${variants[variant]}`;

export function Button({
  variant,
  loading = false,
  disabled,
  children,
  ...props
}: ComponentProps<"button"> & { variant?: keyof typeof variants; loading?: boolean }) {
  return (
    <button {...props} disabled={disabled || loading} className={buttonClass(variant)}>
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
