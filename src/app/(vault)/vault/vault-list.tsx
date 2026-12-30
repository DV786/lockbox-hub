"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Banner } from "@/components/banner";
import { Button, buttonClass } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { guardedClick } from "@/components/leave-guard";
import { leaveExpired, leaveLocked } from "@/components/log-out";
import { Skeleton } from "@/components/skeleton";
import { onVaultChanged } from "@/components/vault-changed";
import { VaultListItem } from "@/components/vault-list-item";
import { getVaultKey } from "@/lib/crypto/key-store";
import { openItems, type ListedItem } from "@/lib/vault/open-items";
import { keepSealedItems } from "@/lib/vault/sealed-items";
import { Icon } from "@/components/icon";

// Copy: docs/V1/UI_DESIGN.md 4.6.
export function VaultList({ heading }: { heading: ReactNode }) {
  const [items, setItems] = useState<ListedItem[] | "loading" | "failed">("loading");

  // Raised by Retry, which loads again.
  const [attempt, setAttempt] = useState(0);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => onVaultChanged(() => setAttempt((n) => n + 1)), []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const key = getVaultKey();
      if (!key) return leaveLocked();

      try {
        const keep = keepSealedItems();
        const response = await fetch("/api/vault/items");
        if (response.status === 401) {
          return leaveExpired();
        }
        if (!response.ok) throw new Error("The list request failed.");
        const { items: stored } = await response.json();
        keep(stored);
        const opened = await openItems(key, stored);
        if (!cancelled) setItems(opened);
      } catch {
        if (!cancelled) setItems("failed");
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  // Primary only while the pane beside the list has no main action of its own.
  const addLogin = (
    <Link
      href="/vault/new"
      onClick={guardedClick(router, "/vault/new")}
      className={buttonClass(pathname === "/vault" ? "primary" : "secondary", false)}
    >
      <Icon name="plus" />
      Add login
    </Link>
  );
  // The heading, with the button beside it once there are logins to list.
  const top = (action?: ReactNode) => (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {heading}
      {action}
    </div>
  );

  if (items === "loading") {
    return (
      <div aria-busy="true" className="flex flex-col gap-2">
        {top()}
        <p role="status" className="sr-only">
          Loading your logins
        </p>
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-14" />
        ))}
      </div>
    );
  }

  if (items === "failed") {
    return (
      <>
        {top()}
        <Banner variant="danger">We could not load your logins. Try again.</Banner>
        <Button
          onClick={() => {
            setItems("loading");
            setAttempt((n) => n + 1);
          }}
        >
          Retry
        </Button>
      </>
    );
  }

  if (items.length === 0) {
    return (
      <>
        {top()}
        <EmptyState
          heading="No logins yet"
          text="Add your first login to get started."
          as={pathname === "/vault" ? "h2" : "p"}
        >
          {addLogin}
        </EmptyState>
      </>
    );
  }

  return (
    <>
      {/* From 640px a button above the list, on a phone a floating one (docs/V1/UI_DESIGN.md 3.2). */}
      {top(<div className="max-sm:hidden">{addLogin}</div>)}
      <Link
        href="/vault/new"
        onClick={guardedClick(router, "/vault/new")}
        aria-label="Add login"
        data-fab
        className="fixed right-4 bottom-4 flex size-14 items-center justify-center rounded-pill bg-primary text-primary-text shadow-lg sm:hidden"
      >
        <Icon name="plus" className="size-6" />
      </Link>
      {/* Room to scroll the last row clear of the floating button. */}
      {/* The padding keeps the focus ring of a row from being cut off where the list scrolls. */}
      <ul className="flex flex-col gap-1 max-lg:panel lg:-m-1 lg:min-h-0 lg:overflow-y-auto lg:p-1">
        {items.map((item) => (
          <VaultListItem
            key={item.id}
            item={item}
            selected={pathname === `/vault/${item.id}` || pathname === `/vault/${item.id}/edit`}
            onClick={guardedClick(router, `/vault/${item.id}`)}
          />
        ))}
      </ul>
    </>
  );
}
