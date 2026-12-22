import type { Metadata } from "next";
import { ItemDetail } from "@/components/item-detail";
import { requireSession } from "@/lib/auth/require-session";

// The name is encrypted, so the server cannot put it in the title.
export const metadata: Metadata = { title: "Login details - Lockbox Hub" };

export default async function ItemPage({ params }: PageProps<"/vault/[id]">) {
  await requireSession();
  const { id } = await params;

  return <ItemDetail key={id} id={id} />;
}
