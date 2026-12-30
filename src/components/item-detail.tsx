"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { isWebAddress, type Login } from "@/lib/vault/login";
import { recordPasswordEvent } from "@/lib/vault/record";
import { buttonClass } from "./button";
import { cardClass } from "./classes";
import { Secret } from "./secret";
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
      <h1 className="text-2xl font-medium break-words">{name}</h1>
      <div className={`${cardClass} divide-y divide-border`}>
        {url && (
          <Row label="Website">
            {/* Only a web address becomes a link, whatever was stored. */}
            {isWebAddress(url) ? (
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
            )}
          </Row>
        )}
        {username && (
          <Row label="Username" actions={<CopyButton iconOnly label="Copy username" value={username} message="Username copied." />}>
            <p className="break-all">{username}</p>
          </Row>
        )}
        <Row
          label="Password"
          actions={
            <>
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
              <CopyButton
                iconOnly
                label="Copy password"
                value={password}
                message="Password copied. It will be cleared from your clipboard in 30 seconds."
                onCopied={() => recordPasswordEvent("password_copied", id)}
              />
            </>
          }
        >
          {/* The dots stay on one line: the buttons move below instead. */}
          <p data-testid="password" className={`font-mono text-lg ${shown ? "break-all" : "whitespace-nowrap"}`}>
            {shown ? <Secret value={password} /> : "••••••••••••"}
          </p>
        </Row>
      </div>
      <div className="flex flex-wrap items-start gap-2">
        <Link href={`/vault/${id}/edit`} className={buttonClass("secondary", false)}>
          Edit
        </Link>
        <DeleteLogin id={id} name={name} />
      </div>
    </div>
  );
}

// One field of the login. The actions move below the value when there is no room beside it.
function Row({ label, actions, children }: { label: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
      <div className="min-w-0 flex-[1_1_10rem]">
        <h2 className="text-sm font-medium text-text-muted">{label}</h2>
        {children}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}
