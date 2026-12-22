"use client";

import { useEffect, useSyncExternalStore } from "react";

// docs/UI_DESIGN.md 5 and 7. One message at a time, kept here so it survives a change of page.
let message = "";
const listeners = new Set<() => void>();

export function showToast(next: string) {
  message = next;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export function Toaster({ duration = 5000 }: { duration?: number }) {
  const text = useSyncExternalStore(
    subscribe,
    () => message,
    () => "",
  );

  useEffect(() => {
    if (!text) return;
    const timer = setTimeout(() => showToast(""), duration);
    return () => clearTimeout(timer);
  }, [text, duration]);

  return (
    // Always present, so a new message is announced.
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-10 flex justify-end">
      {text && (
        <div className="pointer-events-auto flex w-full items-center justify-between gap-3 rounded-lg border border-border bg-surface-2 py-1 pr-1 pl-4 sm:w-auto">
          <p>{text}</p>
          <button
            type="button"
            aria-label="Close"
            onClick={() => showToast("")}
            className="flex size-11 cursor-pointer items-center justify-center rounded-lg"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>
      )}
    </div>
  );
}
