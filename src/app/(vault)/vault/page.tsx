import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/require-session";
import { VaultList } from "./vault-list";

export const metadata: Metadata = { title: "Vault - Lockbox Hub" };

// A Server Component for the session check. The list is a client component: only the browser can decrypt.
export default async function VaultPage() {
  await requireSession();

  return (
    <main className="mx-auto w-full max-w-[1200px] flex-1 p-4">
      {/* The left pane on desktop; the item detail joins on the right in E5. */}
      <div className="flex flex-col gap-4 lg:w-[360px]">
        <h1 className="text-2xl font-semibold">Vault</h1>
        <VaultList />
      </div>
    </main>
  );
}
