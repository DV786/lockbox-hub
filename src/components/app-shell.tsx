import type { ReactNode } from "react";
import { SessionWatcher } from "./session-watcher";
import { TopBar } from "./top-bar";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <SessionWatcher />
      <TopBar />
      {children}
    </>
  );
}
