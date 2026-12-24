import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/require-session";

export const metadata: Metadata = { title: "Vault - Lockbox Hub" };

// The list is in the layout. This is the right-hand pane with nothing selected.
export default async function VaultPage() {
  await requireSession();

  return <p className="py-8 text-center text-text-muted">Select a login to see its details.</p>;
}
