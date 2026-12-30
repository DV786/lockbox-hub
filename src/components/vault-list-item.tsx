import Link from "next/link";
import type { MouseEventHandler } from "react";
import type { ListedItem } from "@/lib/vault/open-items";
import { Icon } from "./icon";

// docs/V1/UI_DESIGN.md 4.6: the whole row is one link.
export function VaultListItem({
  item: { id, name, url },
  selected,
  onClick,
}: {
  item: ListedItem;
  selected: boolean;
  onClick: MouseEventHandler;
}) {
  return (
    <li>
      <Link
        href={`/vault/${id}`}
        prefetch={false}
        onClick={onClick}
        aria-current={selected ? "page" : undefined}
        className="flex min-h-14 items-center sm:max-lg:min-h-16 gap-3 rounded-lg p-2 hover:bg-surface-2 focus-visible:bg-surface-2 aria-[current=page]:bg-selected"
      >
        <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border font-medium">
          {name === null ? <Icon name="alert" className="size-5 text-danger" /> : [...name][0]?.toUpperCase()}
        </span>
        {name === null ? (
          <span className="text-danger">Could not open this item</span>
        ) : (
          <span className="min-w-0">
            <span className="block truncate font-medium">{name}</span>
            {/* An http:// address keeps its start: that one is worth noticing. */}
            {url && <span className="block truncate text-sm text-text-muted">{url.replace(/^https:\/\//i, "")}</span>}
          </span>
        )}
      </Link>
    </li>
  );
}
