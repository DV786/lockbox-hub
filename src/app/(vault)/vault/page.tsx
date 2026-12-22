import type { Metadata } from "next";

export const metadata: Metadata = { title: "Your logins - Lockbox Hub" };

// Placeholder until the vault list (E2). Route protection comes in D9.
export default function VaultPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center p-4">
      <h1 className="text-2xl font-semibold">Your logins</h1>
    </main>
  );
}
