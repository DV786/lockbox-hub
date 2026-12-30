"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { getVaultKey } from "@/lib/crypto/key-store";
import type { Login } from "@/lib/vault/login";
import { openLogin } from "@/lib/vault/open-items";
import { sealedItem } from "@/lib/vault/sealed-items";
import { Banner } from "./banner";
import { Button } from "./button";
import { Icon } from "./icon";
import { leaveExpired, leaveLocked } from "./log-out";
import { Skeleton } from "./skeleton";

type State = "loading" | "failed" | "missing" | "damaged" | Login;

// On a phone the list is not on screen, so this is the way back to it.
export const BackToVault = () => (
  <Link href="/vault" className="inline-flex min-h-11 items-center gap-1 self-start text-link lg:hidden">
    <Icon name="back" />
    Back to vault
  </Link>
);

// Decrypts one login, then shows the children. Give it a key per item.
export function ItemLoader({
  id,
  children,
  damagedActions,
  fromList = false,
}: {
  id: string;
  children: (login: Login) => ReactNode;
  damagedActions?: ReactNode;
  // Uses what the list already fetched. Not for editing, which must start from what the server has now.
  fromList?: boolean;
}) {
  const [item, setItem] = useState<State>("loading");
  // Raised by Retry, which loads again.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const key = getVaultKey();
      if (!key) return leaveLocked();

      try {
        const stored = fromList ? sealedItem(id) : undefined;
        if (stored) {
          const login = (await openLogin(key, stored)) ?? "damaged";
          if (!cancelled) setItem(login);
          return;
        }
        const response = await fetch(`/api/vault/items/${id}`);
        if (response.status === 401) {
          return leaveExpired();
        }
        if (!response.ok && response.status !== 404) throw new Error("The item request failed.");
        const next = response.ok ? ((await openLogin(key, await response.json())) ?? "damaged") : "missing";
        if (!cancelled) setItem(next);
      } catch {
        if (!cancelled) setItem("failed");
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [id, attempt, fromList]);

  if (item === "loading") {
    return (
      <div aria-busy="true" className="flex flex-col gap-2">
        <p role="status" className="sr-only">
          Loading...
        </p>
        <Skeleton className="h-11" />
        <Skeleton className="h-14" />
        <Skeleton className="h-14" />
      </div>
    );
  }

  if (item === "failed") {
    return (
      <div className="flex flex-col gap-4">
        <BackToVault />
        <h1 className="sr-only">Something went wrong</h1>
        <Banner variant="danger">Something went wrong. Check your connection and try again.</Banner>
        <Button
          onClick={() => {
            setItem("loading");
            setAttempt((n) => n + 1);
          }}
        >
          Retry
        </Button>
      </div>
    );
  }

  if (item === "missing" || item === "damaged") {
    return (
      <div className="flex flex-col gap-4">
        <BackToVault />
        <h1 className="text-2xl font-medium">
          {item === "missing" ? "The page you are looking for does not exist." : "Could not open this item"}
        </h1>
        {item === "damaged" && damagedActions}
      </div>
    );
  }

  return children(item);
}
