import { requireSession } from "@/lib/auth/require-session";
import { VaultPanes } from "./vault-panes";

// The list stays while the right-hand side changes. The check is here too: without it, the list would
// start before the page's own check could redirect an expired session.
export default async function VaultPanesLayout({ children }: LayoutProps<"/vault">) {
  await requireSession();

  return <VaultPanes>{children}</VaultPanes>;
}
