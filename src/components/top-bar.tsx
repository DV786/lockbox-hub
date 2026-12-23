"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Banner } from "./banner";
import { buttonClass } from "./button";
import { askToLeave, guardedClick } from "./leave-guard";
import { logOut } from "./log-out";
import { ThemeToggle } from "./theme-toggle";

// docs/UI_DESIGN.md 3.1.
const LINKS = [
  { href: "/activity", label: "Activity" },
  { href: "/settings", label: "Settings" },
];

export function TopBar() {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);

  async function click() {
    setFailed(false);
    setLoading(true);
    // A full page load on purpose: it throws away everything the page held in memory.
    if (await logOut()) return window.location.replace("/login");
    setFailed(true);
    setLoading(false);
  }

  return (
    <header className="border-b border-border bg-surface" onKeyDown={(event) => event.key === "Escape" && setOpen(false)}>
      <div className="relative mx-auto flex h-14 w-full max-w-[1200px] items-center justify-between px-4">
        <Link
          href="/vault"
          onClick={guardedClick(router, "/vault")}
          className="inline-flex min-h-11 items-center font-semibold"
        >
          Lockbox Hub
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          {/* Phones get a menu button. From 640px the same items sit in the bar. */}
          <button
            type="button"
            aria-expanded={open}
            aria-controls="top-menu"
            onClick={() => setOpen(!open)}
            className={`${buttonClass("secondary", false)} sm:hidden`}
          >
            Menu
          </button>
          <div
            id="top-menu"
            className={`${open ? "flex" : "hidden"} absolute top-full right-4 z-10 flex-col gap-2 rounded-lg border border-border bg-surface p-3 sm:static sm:flex sm:flex-row sm:items-center sm:gap-3 sm:border-0 sm:p-0`}
          >
            {LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={(event) => {
                  setOpen(false);
                  guardedClick(router, href)(event);
                }}
                aria-current={pathname === href ? "page" : undefined}
                className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-sm font-medium text-link underline"
              >
                {label}
              </Link>
            ))}
            <button type="button" onClick={() => { setOpen(false); if (!askToLeave(click)) void click(); }} disabled={loading} className={buttonClass("secondary", false)}>
              Log out
            </button>
          </div>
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
