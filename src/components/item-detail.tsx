"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { clearVaultKey, getVaultKey } from "@/lib/crypto/key-store";
import { isWebAddress, type Login } from "@/lib/vault/login";
import { openLogin } from "@/lib/vault/open-items";
import { Banner } from "./banner";
import { Button, buttonClass } from "./button";
import { Skeleton } from "./skeleton";

type State = "loading" | "failed" | "missing" | "damaged" | Login;

const linkClass = "inline-flex min-h-11 items-center text-link underline";

// docs/UI_DESIGN.md 4.7. Give it a key per item, so nothing shown carries over to the next one.
export function ItemDetail({ id }: { id: string }) {
  const [item, setItem] = useState<State>("loading");
  const [shown, setShown] = useState(false);
  // Raised by Retry, which loads again.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      // Without a key the list beside this page logs out and leaves.
      const key = getVaultKey();
      if (!key) return;

      try {
        const response = await fetch(`/api/vault/items/${id}`);
        if (response.status === 401) {
          clearVaultKey();
          return window.location.replace("/login?expired=1");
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
  }, [id, attempt]);

  const back = (
    <Link href="/vault" className={`${linkClass} lg:hidden`}>
      Back to vault
    </Link>
  );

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
        {back}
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
        {back}
        <h1 className="text-2xl font-semibold">
          {item === "missing" ? "The page you are looking for does not exist." : "Could not open this item"}
        </h1>
      </div>
    );
  }

  const { name, url, username, password } = item;

  return (
    <div className="flex flex-col gap-4">
      {back}
      <h1 className="text-2xl font-semibold break-words">{name}</h1>
      {url &&
        // Only a web address becomes a link, whatever was stored.
        (isWebAddress(url) ? (
          <a href={url} target="_blank" rel="noopener noreferrer" className={`${linkClass} break-all`}>
            {url}
          </a>
        ) : (
          <p className="break-all">{url}</p>
        ))}
      {username && (
        <div>
          <h2 className="text-sm font-medium text-text-muted">Username</h2>
          <p className="break-all">{username}</p>
        </div>
      )}
      <div>
        <h2 className="text-sm font-medium text-text-muted">Password</h2>
        <div className="flex flex-wrap items-center gap-3">
          <p data-testid="password" className="min-w-0 flex-1 font-mono break-all">
            {shown ? password : "••••••••••••"}
          </p>
          {/* "password viewed" is logged from here in G3. */}
          <button type="button" onClick={() => setShown(!shown)} className={buttonClass("secondary", false)}>
            {shown ? "Hide" : "Show"}
          </button>
        </div>
      </div>
    </div>
  );
}
