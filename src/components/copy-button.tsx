"use client";

import { useEffect, useState } from "react";
import { CLEAR_AFTER_MS, copySecret } from "@/lib/clipboard";
import { buttonClass } from "./button";
import { showToast } from "./toast";
import { Icon } from "./icon";

// docs/V1/UI_DESIGN.md 5: says "Copied" for 2 seconds and shows a toast. Every copy is cleared again.
export function CopyButton({
  label,
  value,
  message,
  onCopied,
  iconOnly = false,
}: {
  label: string;
  value: string;
  message: string;
  onCopied?: () => void;
  // A square button: the label is then its accessible name only.
  iconOnly?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await copySecret(value);
      setCopied(true);
      onCopied?.();
      // The message stays as long as the copy does.
      showToast(message, CLEAR_AFTER_MS);
    } catch {
      showToast("Something went wrong. Check your connection and try again.");
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={iconOnly ? (copied ? "Copied" : label) : undefined}
      className={iconOnly ? `${buttonClass("secondary", false)} min-w-11 px-0` : buttonClass("secondary")}
    >
      <Icon name={copied ? "check" : "copy"} />
      {!iconOnly && (copied ? "Copied" : label)}
    </button>
  );
}
