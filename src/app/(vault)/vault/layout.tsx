import { VaultPanes } from "./vault-panes";

// The list stays while the right-hand side changes. Each page checks the session itself.
export default function VaultPanesLayout({ children }: LayoutProps<"/vault">) {
  return <VaultPanes>{children}</VaultPanes>;
}
