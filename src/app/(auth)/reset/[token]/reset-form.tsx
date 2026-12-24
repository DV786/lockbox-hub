"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Banner } from "@/components/banner";
import { Button } from "@/components/button";
import { Checkbox } from "@/components/checkbox";
import { PasswordField } from "@/components/password-field";
import { createKeys } from "@/lib/crypto/new-keys";

// Copy: docs/V1/UI_DESIGN.md 4.5.
const LIMITED = "Too many attempts. Try again in a few minutes.";
const FAILED = "Something went wrong. Check your connection and try again.";

const noSubscribe = () => () => {};

export function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  // False in the server HTML. Submitting before React is ready would post the form natively.
  const ready = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  // Read at submit time, so the password is never held in React state.
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [mismatch, setMismatch] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    const password = passwordRef.current!.value;

    setError("");
    if (password !== confirmRef.current!.value) {
      setMismatch(true);
      confirmRef.current!.focus();
      return;
    }
    setMismatch(false);
    setLoading(true);

    try {
      // Argon2id holds the main thread for a moment, so let the loading state paint first.
      await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
      const response = await fetch("/api/auth/reset/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, ...(await createKeys(password)) }),
      });
      // A full page load: it drops everything in memory, and Back does not return to the used link.
      if (response.ok) return window.location.replace("/login?reset=1");
      // Used or expired since the page opened: the server renders that state.
      if (response.status === 400 && (await response.json()).error === "invalid_token") return router.refresh();
      setError(response.status === 429 ? LIMITED : FAILED);
    } catch {
      setError(FAILED);
    }
    setLoading(false);
  }

  return (
    <>
      <h1 className="text-center text-[32px] leading-tight font-semibold">Reset master password</h1>
      <Banner variant="danger">
        Resetting your master password will delete all your saved logins. This cannot be undone.
      </Banner>
      {/* method="post" keeps the fields out of the URL even if the form were ever sent natively. */}
      <form method="post" onSubmit={submit} className="flex flex-col gap-4">
        {error && <Banner variant="danger">{error}</Banner>}
        <Checkbox label="I understand my saved logins will be deleted." required />
        <PasswordField ref={passwordRef} label="New master password" autoComplete="new-password" required />
        <PasswordField
          ref={confirmRef}
          label="Confirm new master password"
          autoComplete="new-password"
          error={mismatch ? "Passwords do not match." : undefined}
          onChange={() => setMismatch(false)}
          required
        />
        <Button type="submit" variant="danger" disabled={!ready} loading={loading}>
          {loading ? "Resetting..." : "Reset and delete my logins"}
        </Button>
      </form>
    </>
  );
}
