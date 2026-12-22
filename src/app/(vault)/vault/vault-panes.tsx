"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { VaultList } from "./vault-list";

// docs/UI_DESIGN.md 4.6: two panes on desktop. On a phone, the list or the page it opened.
export function VaultPanes({ children }: { children: ReactNode }) {
  const onList = usePathname() === "/vault";
  // The page's own heading is the h1 everywhere but on the list itself.
  const Heading = onList ? "h1" : "p";

  return (
    <main className="mx-auto grid w-full max-w-[1200px] flex-1 content-start gap-6 p-4 lg:grid-cols-[360px_minmax(0,1fr)]">
      <div className={`${onList ? "flex" : "hidden lg:flex"} min-w-0 flex-col gap-4`}>
        <Heading className="text-2xl font-semibold">Vault</Heading>
        <VaultList />
      </div>
      <div className={`${onList ? "hidden lg:block" : ""} min-w-0 lg:max-w-[600px]`}>{children}</div>
    </main>
  );
}
