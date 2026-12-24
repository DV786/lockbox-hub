"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export type Theme = "dark" | "light";

type ThemeState = {
  saved: Theme;
  shown: Theme;
  setSaved: (theme: Theme) => void;
  // Shows a theme without saving it, or null for the saved one again.
  setPreview: (theme: Theme | null) => void;
};

const ThemeContext = createContext<ThemeState | null>(null);

export const useTheme = () => useContext(ThemeContext)!;

// The attribute is in the server's HTML, so a page never appears in the wrong theme first. Only signed-in
// pages have it; the CSS applies it to the whole document (globals.css).
export function ThemeRoot({ initial, children }: { initial: Theme; children: ReactNode }) {
  const [saved, setSaved] = useState(initial);
  const [preview, setPreview] = useState<Theme | null>(null);
  const shown = preview ?? saved;

  return (
    <ThemeContext.Provider value={{ saved, shown, setSaved, setPreview }}>
      <div data-theme={shown} className="contents">
        {children}
      </div>
    </ThemeContext.Provider>
  );
}
