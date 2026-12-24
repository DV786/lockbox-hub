"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// The path shown last. Outlives the component, which mounts again after logging in.
let previous: string | null = null;

// A page change often removes what had the focus, which sends a keyboard or screen reader user back to the top of
// the document. Then the new page's heading gets it (docs/V1/UI_DESIGN.md 7). Focus that survived is left alone.
export function RouteFocus() {
  const pathname = usePathname();

  useEffect(() => {
    // On the first page of a full load the browser's own behaviour is right.
    // Guarded: the entry can be missing, for example under a faked clock.
    const loaded = performance.getEntriesByType("navigation")[0];
    const from = previous ?? (loaded ? new URL(loaded.name).pathname : pathname);
    previous = pathname;
    if (from === pathname) return;

    const lost = () => {
      const active = document.activeElement;
      return !active || active === document.body || !active.checkVisibility();
    };
    function focusHeading() {
      const heading = [...document.querySelectorAll<HTMLElement>("main h1")].find((h1) => h1.checkVisibility());
      if (!heading || !lost()) return false;
      heading.tabIndex = -1;
      heading.focus();
      return true;
    }
    if (!lost() || focusHeading()) return;

    // The heading may still be loading. Give up once the user has moved on by themselves.
    const observer = new MutationObserver(() => (focusHeading() || !lost()) && observer.disconnect());
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
