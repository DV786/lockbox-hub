import type { ReactNode } from "react";

// docs/UI_DESIGN.md 5. The children are the one button.
export function EmptyState({ heading, text, children }: { heading: string; text: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 py-8 text-center">
      <h2 className="text-xl font-semibold">{heading}</h2>
      <p className="text-text-muted">{text}</p>
      {children}
    </div>
  );
}
