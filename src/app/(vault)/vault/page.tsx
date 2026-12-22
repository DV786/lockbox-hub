import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/require-session";

export const metadata: Metadata = { title: "Your logins - Lockbox Hub" };

// Placeholder until the vault list (E2).
export default async function VaultPage() {
  await requireSession();

  return (
    <main className="flex flex-1 flex-col items-center justify-center p-4">
      <h1 className="text-2xl font-semibold">Your logins</h1>
    </main>
  );
}
