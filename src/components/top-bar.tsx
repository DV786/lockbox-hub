"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Banner } from "./banner";
import { buttonClass } from "./button";
import { askToLeave, guardedClick } from "./leave-guard";
import { logOut } from "./log-out";

// Theme toggle and Settings join with their own steps, and the phone menu with I1 (docs/UI_DESIGN.md 3.1).
export function TopBar() {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  async function click() {
    setFailed(false);
    setLoading(true);
    // A full page load on purpose: it throws away everything the page held in memory.
    if (await logOut()) return window.location.replace("/login");
    setFailed(true);
    setLoading(false);
  }

  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex h-14 w-full max-w-[1200px] items-center justify-between px-4">
        <Link
          href="/vault"
          onClick={guardedClick(router, "/vault")}
          className="inline-flex min-h-11 items-center font-semibold"
        >
          Lockbox Hub
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/activity"
            onClick={guardedClick(router, "/activity")}
            aria-current={pathname === "/activity" ? "page" : undefined}
            className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-sm font-medium text-link underline"
          >
            Activity
          </Link>
          <button type="button" onClick={() => askToLeave(click) || click()} disabled={loading} className={buttonClass("secondary", false)}>
            Log out
          </button>
        </div>
      </div>
      {failed && (
        <div className="mx-auto w-full max-w-[1200px] px-4 pb-3">
          <Banner variant="danger">Something went wrong. Check your connection and try again.</Banner>
        </div>
      )}
    </header>
  );
}
