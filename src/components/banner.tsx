import type { ReactNode } from "react";
import { Icon } from "./icon";

const styles = {
  // A standing notice is not announced as an alert; an error is.
  info: { box: "border border-border bg-surface-2", role: "status", icon: "info" },
  warning: { box: "bg-warning-bg text-warning", role: "note", icon: "warning" },
  danger: { box: "bg-danger-bg text-danger", role: "alert", icon: "alert" },
} as const;

export function Banner({ variant, children }: { variant: keyof typeof styles; children: ReactNode }) {
  const { box, role, icon } = styles[variant];

  return (
    <div role={role} className={`flex gap-3 rounded-lg p-3 text-sm ${box}`}>
      <Icon name={icon} />
      <p>{children}</p>
    </div>
  );
}
