import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/require-session";
import { AddLoginForm } from "./add-login-form";

export const metadata: Metadata = { title: "Add login - Lockbox Hub" };

export default async function AddLoginPage() {
  await requireSession();

  return (
    <main className="mx-auto w-full max-w-[1200px] flex-1 p-4">
      {/* A full page for now; it moves to the right-hand pane with the item detail (E5). */}
      <div className="flex flex-col gap-4 lg:w-[480px]">
        <h1 className="text-2xl font-semibold">Add login</h1>
        <AddLoginForm />
      </div>
    </main>
  );
}
