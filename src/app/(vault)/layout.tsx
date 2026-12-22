import { AppShell } from "@/components/app-shell";

export default function VaultLayout({ children }: LayoutProps<"/">) {
  return <AppShell>{children}</AppShell>;
}
