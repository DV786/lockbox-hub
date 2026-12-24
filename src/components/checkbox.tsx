import type { ComponentProps } from "react";

export function Checkbox({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  return (
    // The whole label is the 44px target.
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
      <input {...props} type="checkbox" className="size-5 shrink-0 accent-primary" />
      {label}
    </label>
  );
}
