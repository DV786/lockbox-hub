"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, type KeyboardEvent } from "react";
import { Banner } from "./banner";
import { buttonClass } from "./button";
import { askToLeave, guardedClick } from "./leave-guard";
import { logOut } from "./log-out";
import { ThemeToggle } from "./theme-toggle";
import { pageWidth } from "./classes";

// docs/V1/UI_DESIGN.md 3.1.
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
  const menuButton = useRef<HTMLButtonElement>(null);
  // The menu closes on any page change, back and forward included.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }

  // Focus may be on an item that is about to be hidden.
  function closeOnEscape(event: KeyboardEvent) {
    if (event.key !== "Escape" || !open) return;
    setOpen(false);
    menuButton.current?.focus();
  }

  async function click() {
    setFailed(false);
    setLoading(true);
    // A full page load on purpose: it throws away everything the page held in memory.
    if (await logOut()) return window.location.replace("/login");
    setFailed(true);
    setLoading(false);
  }

  return (
    <header className="border-b border-border bg-surface" onKeyDown={closeOnEscape}>
      <div className={`${pageWidth} relative flex h-14 items-center justify-between px-4`}>
        <Link
          href="/vault"
          onClick={(event) => {
            setOpen(false);
            guardedClick(router, "/vault")(event);
          }}
          className="inline-flex min-h-11 items-center font-semibold"
        >
          Lockbox Hub
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          {/* Phones get a menu button. From 640px the same items sit in the bar. */}
          <button
            ref={menuButton}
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
        <div className={`${pageWidth} px-4 pb-3`}>
          <Banner variant="danger">Something went wrong. Check your connection and try again.</Banner>
        </div>
      )}
    </header>
  );
}
