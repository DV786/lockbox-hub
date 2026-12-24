"use client";

import { useState, useSyncExternalStore } from "react";
import { leaveExpired } from "./log-out";
import { useTheme } from "./theme";
import { showToast } from "./toast";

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
      className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border-input disabled:cursor-default aria-disabled:cursor-default"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2">
        {shown === "dark" ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19" />
          </>
        ) : (
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        )}
      </svg>
    </button>
  );
}
