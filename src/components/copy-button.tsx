"use client";

import { useEffect, useState } from "react";
import { CLEAR_AFTER_MS, copySecret } from "@/lib/clipboard";
import { buttonClass } from "./button";
import { showToast } from "./toast";

// docs/V1/UI_DESIGN.md 5: says "Copied" for 2 seconds and shows a toast. Every copy is cleared again.
export function CopyButton({
  label,
  value,
  message,
  onCopied,
}: {
  label: string;
  value: string;
  message: string;
  onCopied?: () => void;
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
    <button type="button" onClick={copy} className={buttonClass("secondary")}>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2">
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15V5a1 1 0 0 1 1-1h10" />
      </svg>
      {copied ? "Copied" : label}
    </button>
  );
}
