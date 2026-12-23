import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/require-session";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Settings - Lockbox Hub" };

// The session check already reads the setting, so the form starts with the saved value and needs no fetch.
export default async function SettingsPage() {
  const { timeout } = await requireSession();

  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-4 p-4">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <SettingsForm timeout={timeout} />
    </main>
  );
}
