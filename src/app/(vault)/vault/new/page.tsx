import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/require-session";
import { AddLoginForm } from "./add-login-form";

export const metadata: Metadata = { title: "Add login - Lockbox Hub" };

export default async function AddLoginPage() {
  await requireSession();

  return (
    <div className="flex flex-col gap-4 lg:max-w-[480px]">
      <h1 className="text-2xl font-semibold">Add login</h1>
      <AddLoginForm />
    </div>
  );
}
