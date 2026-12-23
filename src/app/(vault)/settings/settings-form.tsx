"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { Banner } from "@/components/banner";
import { Button } from "@/components/button";
import { leaveExpired } from "@/components/log-out";
import { RadioGroup } from "@/components/radio-group";
import { sessionChanged } from "@/components/session-changed";
import { showToast } from "@/components/toast";

type Timeout = "1h" | "1d";

// Copy: docs/UI_DESIGN.md 4.10.
const TIMEOUTS = [
  { value: "1h", label: "1 hour" },
  { value: "1d", label: "1 day" },
] as const;

const noSubscribe = () => () => {};

export function SettingsForm({ timeout }: { timeout: Timeout }) {
  const router = useRouter();
  // False in the server HTML. A choice made before React is ready would be lost.
  const ready = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  const [saved, setSaved] = useState(timeout);
  const [chosen, setChosen] = useState(timeout);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setFailed(false);
    setSaving(true);
    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionTimeout: chosen }),
      });
      if (response.status === 401) return leaveExpired();
      if (response.ok) {
        setSaved(chosen);
        sessionChanged();
        // So coming back to this page does not show the old value from the router's cache.
        router.refresh();
        showToast("Settings saved.");
      } else {
        setFailed(true);
      }
    } catch {
      setFailed(true);
    }
    setSaving(false);
  }

  return (
    <form method="post" onSubmit={submit} className="flex flex-col gap-4">
      {failed && <Banner variant="danger">Something went wrong. Check your connection and try again.</Banner>}
      <RadioGroup
        legend="Session"
        help="You will be logged out after this much time without activity."
        name="timeout"
        options={TIMEOUTS}
        value={chosen}
        onChange={setChosen}
      />
      <Button type="submit" disabled={!ready || chosen === saved} loading={saving}>
        Save settings
      </Button>
    </form>
  );
}
