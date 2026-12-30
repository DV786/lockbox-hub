"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { VaultList } from "./vault-list";
import { pagePadding, pageWidth } from "@/components/classes";

// docs/V1/UI_DESIGN.md 2.4 and 4.6: two panes on desktop. Below that, the list or the page it opened, in one column
// that is at most 600px wide from 640px up.
export function VaultPanes({ children }: { children: ReactNode }) {
  const onList = usePathname() === "/vault";
  // The page's own heading is the h1 everywhere but on the list itself.
  const Heading = onList ? "h1" : "p";

  return (
    <main className={`${pageWidth} grid flex-1 content-start gap-8 ${pagePadding} sm:max-lg:max-w-[632px] lg:grid-cols-[320px_minmax(0,1fr)]`}>
      {/* On desktop as tall as the window at most (less the top bar and padding), so the list scrolls inside it. */}
      <div
        className={`${onList ? "flex" : "hidden lg:flex"} min-w-0 flex-col gap-3 max-sm:pb-18 lg:panel lg:sticky lg:top-8 lg:max-h-[calc(100dvh-121px)] lg:self-start`}
      >
        <VaultList heading={<Heading className="text-2xl font-medium">Vault</Heading>} />
      </div>
      <div className={`${onList ? "hidden lg:block" : ""} min-w-0`}>{children}</div>
    </main>
  );
}
