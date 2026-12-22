import type { ComponentProps } from "react";

// Primary button (docs/UI_DESIGN.md 5). Other variants are added by the screens that need them.
export function Button({
  loading = false,
  disabled,
  children,
  ...props
}: ComponentProps<"button"> & { loading?: boolean }) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 font-medium text-primary-text disabled:cursor-default disabled:opacity-70"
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
