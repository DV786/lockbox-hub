"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Banner } from "@/components/banner";
import { Button, buttonClass } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { logOut } from "@/components/log-out";
import { Skeleton } from "@/components/skeleton";
import { VaultListItem } from "@/components/vault-list-item";
import { clearVaultKey, getVaultKey } from "@/lib/crypto/key-store";
import { openItems, type ListedItem } from "@/lib/vault/open-items";

// Copy: docs/UI_DESIGN.md 4.6.
const addLogin = (
  <Link href="/vault/new" prefetch={false} className={buttonClass()}>
    Add login
  </Link>
);

export function VaultList() {
  const [items, setItems] = useState<ListedItem[] | "loading" | "failed">("loading");

  // Raised by Retry, which loads again.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const key = getVaultKey();
      // A reload or a new tab: still logged in, but nothing can be decrypted (docs/DESIGN.md 4.5).
      if (!key) {
        await logOut();
        return window.location.replace("/login?locked=1");
      }

      try {
        const response = await fetch("/api/vault/items");
        if (response.status === 401) {
          clearVaultKey();
          return window.location.replace("/login?expired=1");
        }
        if (!response.ok) throw new Error("The list request failed.");
        const opened = await openItems(key, (await response.json()).items);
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

  if (items === "loading") {
    return (
      <div aria-busy="true" className="flex flex-col gap-2">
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
      <EmptyState heading="No logins yet" text="Add your first login to get started.">
        {addLogin}
      </EmptyState>
    );
  }

  return (
    <>
      {addLogin}
      <ul className="flex flex-col gap-1">
        {items.map((item) => (
          <VaultListItem key={item.id} item={item} />
        ))}
      </ul>
    </>
  );
}
