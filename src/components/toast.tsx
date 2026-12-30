"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { Icon } from "./icon";

// docs/V1/UI_DESIGN.md 5 and 7. One message at a time, kept here so it survives a change of page.
// A new object for every call, so showing the same text again restarts its time.
let current = { text: "", duration: 5000 };
const listeners = new Set<() => void>();

export function showToast(text: string, duration = 5000) {
  current = { text, duration };
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

const nothing = { text: "", duration: 0 };

export function Toaster() {
  const toast = useSyncExternalStore(
    subscribe,
    () => current,
    () => nothing,
  );
  const { text } = toast;
  // Only the list shows the floating add button. On a phone it stays in the page, hidden, behind a login.
  const onList = usePathname() === "/vault";
  const region = useRef<HTMLDivElement>(null);
  // Where the focus was before it moved into the message.
  const cameFrom = useRef<HTMLElement | null>(null);

  function close() {
    showToast("");
    cameFrom.current?.focus();
  }

  useEffect(() => {
    if (!toast.text) return;
    const timer = setTimeout(() => {
      // The message may time out while the focus is on its Close button.
      const held = region.current?.contains(document.activeElement);
      showToast("");
      if (held) cameFrom.current?.focus();
    }, toast.duration);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    // Always present, so a new message is announced.
    <div
      ref={region}
      role="status"
      onFocus={(event) => {
        if (event.relatedTarget) cameFrom.current = event.relatedTarget as HTMLElement;
      }}
      // Above the floating add button when a phone shows it (16px + 56px + 16px).
      className={`pointer-events-none fixed inset-x-4 bottom-4 z-10 flex justify-end ${onList ? "max-sm:[body:has([data-fab])_&]:bottom-22" : ""}`}
    >
      {text && (
        <div className="pointer-events-auto flex w-full items-center justify-between gap-3 rounded-lg border border-border bg-surface-2 py-1 pr-1 pl-4 sm:w-auto">
          <p>{text}</p>
          <button
            type="button"
            aria-label="Close"
            onClick={close}
            className="flex size-11 cursor-pointer items-center justify-center rounded-lg"
          >
            <Icon name="close" />
          </button>
        </div>
      )}
    </div>
  );
}
