import type { Metadata } from "next";
import { ItemEditor } from "@/components/item-editor";
import { requireSession } from "@/lib/auth/require-session";

export const metadata: Metadata = { title: "Edit login - Lockbox Hub" };

export default async function EditItemPage({ params }: PageProps<"/vault/[id]/edit">) {
  await requireSession();
  const { id } = await params;

  return <ItemEditor key={id} id={id} />;
}
