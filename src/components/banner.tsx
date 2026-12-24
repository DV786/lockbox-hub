import type { ReactNode } from "react";

const styles = {
  // A standing notice is not announced as an alert; an error is.
  info: { box: "border border-border bg-surface-2", role: "status", icon: "ℹ" },
  warning: { box: "bg-warning-bg text-warning", role: "note", icon: "⚠" },
  danger: { box: "bg-danger-bg text-danger", role: "alert", icon: "✕" },
} as const;

export function Banner({ variant, children }: { variant: keyof typeof styles; children: ReactNode }) {
  const { box, role, icon } = styles[variant];

  return (
    <div role={role} className={`flex gap-3 rounded-lg p-3 text-sm ${box}`}>
      <span aria-hidden="true">{icon}</span>
      <p>{children}</p>
    </div>
  );
}
