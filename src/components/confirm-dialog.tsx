"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { buttonClass } from "./button";

// docs/V1/UI_DESIGN.md 5 and 6. A native modal dialog traps focus, closes on Escape and gives focus back.
// The cancel button comes first, so it gets the focus.
export function ConfirmDialog({
  heading,
  text,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
}: {
  heading: string;
  text: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  // A layout effect, so close() runs while the dialog is still on the page and focus can return.
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-heading`}
      aria-describedby={`${id}-text`}
      // Escape. The parent removes the dialog, so the browser must not close it first.
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-[400px] rounded-xl border border-border bg-surface p-6 text-text shadow-lg backdrop:bg-bg/80"
    >
      <h2 id={`${id}-heading`} className="text-xl font-medium">
        {heading}
      </h2>
      <p id={`${id}-text`} className="py-3 break-words text-text-muted">
        {text}
      </p>
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onCancel} className={buttonClass("secondary", false)}>
          {cancelLabel}
        </button>
        <button type="button" onClick={onConfirm} className={buttonClass("danger", false)}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
