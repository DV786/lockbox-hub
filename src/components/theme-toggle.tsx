"use client";

import { useState, useSyncExternalStore } from "react";
import { leaveExpired } from "./log-out";
import { useTheme } from "./theme";
import { showToast } from "./toast";
import { Icon } from "./icon";

const noSubscribe = () => () => {};

// docs/V1/UI_DESIGN.md 3.1: changes right away and saves the choice for the account.
export function ThemeToggle() {
  const { saved, shown, setSaved, setPreview } = useTheme();
  const [saving, setSaving] = useState(false);
  // False in the server HTML: a click before React is ready would do nothing.
  const ready = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  const next = shown === "dark" ? "light" : "dark";

  async function toggle() {
    if (saving) return;
    const before = saved;
    setSaved(next);
    setPreview(null);
    // One save at a time, so two quick clicks cannot arrive in the wrong order.
    setSaving(true);
    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: next }),
      });
      if (response.status === 401) return leaveExpired();
      if (!response.ok) throw new Error();
    } catch {
      setSaved(before);
      showToast("Something went wrong. Check your connection and try again.");
    }
    setSaving(false);
  }

  return (
    <button
      type="button"
      aria-label={`Switch to ${next} theme`}
      onClick={toggle}
      disabled={!ready}
      // Not disabled while saving, which would drop the keyboard focus.
      aria-disabled={saving || undefined}
      className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-text-muted hover:text-text disabled:cursor-default aria-disabled:cursor-default"
    >
      <Icon name={shown === "dark" ? "sun" : "moon"} />
    </button>
  );
}
