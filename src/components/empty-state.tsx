import type { ReactNode } from "react";

// docs/V1/UI_DESIGN.md 5. The children are the one button.
export function EmptyState({
  heading,
  text,
  children,
  as: Heading = "h2",
}: {
  heading: string;
  text: string;
  children: ReactNode;
  // "p" where the page's h1 comes later in the document.
  as?: "h2" | "p";
}) {
  return (
    <div className="flex flex-col items-center gap-3 py-8 text-center">
      <Heading className="text-xl font-semibold">{heading}</Heading>
      <p className="text-text-muted">{text}</p>
      {children}
    </div>
  );
}
