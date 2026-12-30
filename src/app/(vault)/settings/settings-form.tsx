"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { Banner } from "@/components/banner";
import { Button } from "@/components/button";
import { leaveExpired } from "@/components/log-out";
import { RadioGroup } from "@/components/radio-group";
import { sessionChanged } from "@/components/session-changed";
import { useTheme } from "@/components/theme";
import { showToast } from "@/components/toast";

type Timeout = "1h" | "1d";

// Copy: docs/V1/UI_DESIGN.md 4.10.
const TIMEOUTS = [
  { value: "1h", label: "1 hour" },
  { value: "1d", label: "1 day" },
] as const;

const THEMES = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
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
  const theme = useTheme();
  const { setPreview } = theme;
  const changed = { timeout: chosen !== saved, theme: theme.shown !== theme.saved };

  // A theme that was tried but not saved goes back when the page is left.
  useEffect(() => () => setPreview(null), [setPreview]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setFailed(false);
    setSaving(true);
    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(changed.timeout && { sessionTimeout: chosen }),
          ...(changed.theme && { theme: theme.shown }),
        }),
      });
      if (response.status === 401) return leaveExpired();
      if (response.ok) {
        setSaved(chosen);
        theme.setSaved(theme.shown);
        setPreview(null);
        if (changed.timeout) sessionChanged();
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
      <RadioGroup legend="Appearance" name="theme" options={THEMES} value={theme.shown} onChange={setPreview} />
      <Button type="submit" className="sm:w-auto sm:self-start" disabled={!ready} aria-disabled={!(changed.timeout || changed.theme)} loading={saving}>
        Save settings
      </Button>
    </form>
  );
}
