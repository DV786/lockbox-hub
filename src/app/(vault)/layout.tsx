import { AppShell } from "@/components/app-shell";
import { requireSession } from "@/lib/auth/require-session";

// The theme is read with the session, so the server renders the right one.
export default async function VaultLayout({ children }: LayoutProps<"/">) {
  const { theme } = await requireSession();

  return <AppShell theme={theme}>{children}</AppShell>;
}
