"use client";

import Link from "next/link";
import { useState } from "react";
import { isWebAddress, type Login } from "@/lib/vault/login";
import { recordPasswordEvent } from "@/lib/vault/record";
import { buttonClass } from "./button";
import { CopyButton } from "./copy-button";
import { DeleteLogin } from "./delete-login";
import { BackToVault, ItemLoader } from "./item-loader";

// docs/V1/UI_DESIGN.md 4.7. Give it a key per item, so nothing shown carries over to the next one.
export function ItemDetail({ id }: { id: string }) {
  return (
    <ItemLoader id={id} fromList damagedActions={<DeleteLogin id={id} />}>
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
          <div className="flex flex-wrap items-center gap-3">
            {/* Below 10rem of room the button moves under it. */}
            <p className="min-w-0 flex-[1_1_10rem] break-all">{username}</p>
            <div>
              <CopyButton label="Copy username" value={username} message="Username copied." />
            </div>
          </div>
        </div>
      )}
      <div>
        <h2 className="text-sm font-medium text-text-muted">Password</h2>
        <div className="flex flex-wrap items-center gap-3">
          {/* The dots stay on one line: the buttons move below instead. */}
          <p
            data-testid="password"
            className={`flex-1 font-mono ${shown ? "min-w-0 break-all" : "whitespace-nowrap"}`}
          >
            {shown ? password : "••••••••••••"}
          </p>
          <button
            type="button"
            onClick={() => {
              if (!shown) recordPasswordEvent("password_viewed", id);
              setShown(!shown);
            }}
            className={buttonClass("secondary", false)}
          >
            {shown ? "Hide" : "Show"}
          </button>
          <div>
            <CopyButton
              label="Copy password"
              value={password}
              message="Password copied. It will be cleared from your clipboard in 30 seconds."
              onCopied={() => recordPasswordEvent("password_copied", id)}
            />
          </div>
        </div>
      </div>
      <Link href={`/vault/${id}/edit`} className={buttonClass("secondary")}>
        Edit
      </Link>
      <DeleteLogin id={id} name={name} />
    </div>
  );
}
