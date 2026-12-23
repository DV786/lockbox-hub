import type { ReactNode } from "react";
import { SessionWatcher } from "./session-watcher";
import { ThemeRoot, type Theme } from "./theme";
import { Toaster } from "./toast";
import { TopBar } from "./top-bar";

export function AppShell({ theme, children }: { theme: Theme; children: ReactNode }) {
  return (
    <ThemeRoot initial={theme}>
      <SessionWatcher />
      <TopBar />
      {children}
      <Toaster />
    </ThemeRoot>
  );
}
