import type { Metadata } from "next";
import { Icon } from "@/components/icon";
import { requireSession } from "@/lib/auth/require-session";

export const metadata: Metadata = { title: "Vault - Lockbox Hub" };

// The list is in the layout. This is the right-hand pane with nothing selected.
export default async function VaultPage() {
  await requireSession();

  return (
    <div className="flex min-h-90 flex-col items-center justify-center gap-3 rounded-xl border border-border text-center text-text-muted">
      <Icon name="lock" className="size-8" />
      <p>Select a login to see its details.</p>
    </div>
  );
}
