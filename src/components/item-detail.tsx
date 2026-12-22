"use client";

import Link from "next/link";
import { useState } from "react";
import { isWebAddress, type Login } from "@/lib/vault/login";
import { buttonClass } from "./button";
import { DeleteLogin } from "./delete-login";
import { BackToVault, ItemLoader } from "./item-loader";

// docs/UI_DESIGN.md 4.7. Give it a key per item, so nothing shown carries over to the next one.
export function ItemDetail({ id }: { id: string }) {
  return (
    <ItemLoader id={id} damagedActions={<DeleteLogin id={id} />}>
      {(login) => <Details id={id} login={login} />}
    </ItemLoader>
  );
}

function Details({ id, login }: { id: string; login: Login }) {
  const [shown, setShown] = useState(false);
  const { name, url, username, password } = login;

  return (
    <div className="flex flex-col gap-4">
      <BackToVault />
      <h1 className="text-2xl font-semibold break-words">{name}</h1>
      {url &&
        // Only a web address becomes a link, whatever was stored.
        (isWebAddress(url) ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center break-all text-link underline"
          >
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
      <Link href={`/vault/${id}/edit`} className={buttonClass("secondary")}>
        Edit
      </Link>
      <DeleteLogin id={id} name={name} />
    </div>
  );
}
