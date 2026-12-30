"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, type KeyboardEvent } from "react";
import { Banner } from "./banner";
import { buttonClass } from "./button";
import { askToLeave, guardedClick } from "./leave-guard";
import { logOut } from "./log-out";
import { ThemeToggle } from "./theme-toggle";
import { Icon } from "./icon";
import { pageWidth } from "./classes";

// docs/V1/UI_DESIGN.md 3.1.
const LINKS = [
  { href: "/vault", label: "Vault" },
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
      <div className={`${pageWidth} relative flex min-h-14 flex-wrap items-center justify-between gap-x-2 px-4 py-1.5 lg:px-6`}>
        <Link
          href="/vault"
          onClick={(event) => {
            setOpen(false);
            guardedClick(router, "/vault")(event);
          }}
          className="inline-flex min-h-11 items-center gap-2 font-medium"
        >
          <Icon name="lock" />
          Lockbox Hub
        </Link>
        <div className="flex items-center gap-1">
          {/* From 640px the links come before it, on a phone it sits beside the menu button. */}
          <ThemeToggle />
          {/* Phones get a menu button. From 640px the same items sit in the bar. */}
          <button
            ref={menuButton}
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="top-menu"
            onClick={() => setOpen(!open)}
            className={`${buttonClass("quiet", false)} min-w-11 px-0 sm:hidden`}
          >
            <Icon name="menu" />
          </button>
          <div
            id="top-menu"
            className={`${open ? "flex" : "hidden"} absolute top-full right-2 z-10 w-48 flex-col gap-1 rounded-xl border border-border bg-surface p-2 shadow-lg sm:static sm:order-first sm:flex sm:w-auto sm:flex-row sm:items-center sm:border-0 sm:p-0 sm:shadow-none`}
          >
            {LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={(event) => {
                  setOpen(false);
                  guardedClick(router, href)(event);
                }}
                // The vault stays current on the pages inside it.
                aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}
                className={`${buttonClass("quiet", false)} max-sm:justify-start aria-[current=page]:bg-selected aria-[current=page]:text-text`}
              >
                {label}
              </Link>
            ))}
            <button type="button" onClick={() => { setOpen(false); if (!askToLeave(click)) void click(); }} disabled={loading} className={`${buttonClass("quiet", false)} max-sm:justify-start`}>
              Log out
            </button>
          </div>
        </div>
      </div>
      {failed && (
        <div className={`${pageWidth} px-4 pb-3 lg:px-6`}>
          <Banner variant="danger">Something went wrong. Check your connection and try again.</Banner>
        </div>
      )}
    </header>
  );
}
