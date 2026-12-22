import type { ReactNode } from "react";
import { SessionWatcher } from "./session-watcher";
import { Toaster } from "./toast";
import { TopBar } from "./top-bar";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <SessionWatcher />
      <TopBar />
      {children}
      <Toaster />
    </>
  );
}
