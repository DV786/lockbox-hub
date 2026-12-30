"use client";

import { useState } from "react";
import { buttonClass } from "./button";
import { TextField, type TextFieldProps } from "./text-field";
import { Icon } from "./icon";

// With onGenerate, a Generate button opens the generator under the field (docs/V1/UI_DESIGN.md 4.8).
export function PasswordField({
  onGenerate,
  generating,
  onShow,
  ...props
}: Omit<TextFieldProps, "type" | "trailing"> & { onGenerate?: () => void; generating?: boolean; onShow?: () => void }) {
  const [shown, setShown] = useState(false);

  return (
    <TextField
      {...props}
      type={shown ? "text" : "password"}
      className="font-mono"
      // A shown password must not be spell checked: some browsers send the text to a service.
      spellCheck={false}
      autoCapitalize="none"
      trailing={
        <>
        <button
          type="button"
          // The name stays the same and aria-pressed carries the state.
          aria-label={`Show ${props.label.toLowerCase()}`}
          aria-pressed={shown}
          onClick={() => {
            if (!shown) onShow?.();
            setShown(!shown);
          }}
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border-input"
        >
          <Icon name={shown ? "eyeOff" : "eye"} />
        </button>
        {onGenerate && (
          <button
            type="button"
            aria-expanded={generating}
            onClick={onGenerate}
            className={buttonClass("secondary", false)}
          >
            Generate
          </button>
        )}
        </>
      }
    />
  );
}
