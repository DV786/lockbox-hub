"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Banner } from "./banner";
import { Button } from "./button";
import { ConfirmDialog } from "./confirm-dialog";
import { leaveExpired } from "./log-out";
import { showToast } from "./toast";
import { vaultChanged } from "./vault-changed";

// Copy: docs/V1/UI_DESIGN.md 4.7 and 6.1. No name when the item cannot be opened.
export function DeleteLogin({ id, name }: { id: string; name?: string }) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [failed, setFailed] = useState(false);

  async function remove() {
    setAsking(false);
    setFailed(false);
    setDeleting(true);
    try {
      const response = await fetch(`/api/vault/items/${id}`, { method: "DELETE" });
      if (response.status === 401) {
        return leaveExpired();
      }
      // 404: already gone, for example deleted in another tab.
      if (response.ok || response.status === 404) {
        showToast("Login deleted.");
        vaultChanged();
        // Replaced, so Back does not return to the deleted login.
        return router.replace("/vault");
      }
    } catch {
      // Reported below.
    }
    setFailed(true);
    setDeleting(false);
  }

  return (
    <>
      {failed && (
        <div className="basis-full">
          <Banner variant="danger">Something went wrong. Check your connection and try again.</Banner>
        </div>
      )}
      <Button variant="dangerText" fullWidth={false} loading={deleting} onClick={() => setAsking(true)}>
        Delete
      </Button>
      {asking && (
        <ConfirmDialog
          heading="Delete this login?"
          text={`${name ?? "This item"} will be deleted. This cannot be undone.`}
          cancelLabel="Cancel"
          confirmLabel="Delete"
          onCancel={() => setAsking(false)}
          onConfirm={remove}
        />
      )}
    </>
  );
}
