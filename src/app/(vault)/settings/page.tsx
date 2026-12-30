import type { Metadata } from "next";
import { pagePadding, pageWidth } from "@/components/classes";
import { requireSession } from "@/lib/auth/require-session";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Settings - Lockbox Hub" };

// The session check already reads the setting, so the form starts with the saved value and needs no fetch.
export default async function SettingsPage() {
  const { timeout } = await requireSession();

  return (
    <main className={`${pageWidth} flex-1 ${pagePadding}`}>
      <div className="flex max-w-[560px] flex-col gap-4">
        <h1 className="text-2xl font-medium">Settings</h1>
        <SettingsForm timeout={timeout} />
      </div>
    </main>
  );
}
