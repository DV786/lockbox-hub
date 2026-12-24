"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { Banner } from "@/components/banner";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { EMAIL_PATTERN } from "@/lib/validation/email";

const noSubscribe = () => () => {};

// Copy: docs/V1/UI_DESIGN.md 4.4.
export function ResetRequestForm() {
  // False in the server HTML. Submitting before React is ready would post the form natively.
  const ready = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<"sent" | "limited" | "failed">();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");
    setResult(undefined);
    setLoading(true);
    try {
      const response = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setResult(response.ok ? "sent" : response.status === 429 ? "limited" : "failed");
    } catch {
      setResult("failed");
    }
    setLoading(false);
  }

  return (
    <>
      <h1 className="text-center text-[32px] leading-tight font-semibold">Forgot master password?</h1>
      {result === "limited" && <Banner variant="danger">Too many attempts. Try again in a few minutes.</Banner>}
      {result === "failed" && (
        <Banner variant="danger">Something went wrong. Check your connection and try again.</Banner>
      )}
      <form method="post" onSubmit={submit} className="flex flex-col gap-4">
        <TextField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          pattern={EMAIL_PATTERN}
          maxLength={254}
          required
        />
        <Button type="submit" disabled={!ready} loading={loading}>
          Send reset link
        </Button>
      </form>
      {/* Always present, so the result is announced when it appears. */}
      <p role="status" className="text-center text-sm text-text-muted empty:hidden">
        {result === "sent" ? "If this email has an account, we sent a reset link. The link expires in 30 minutes." : ""}
      </p>
      <Link href="/login" className="inline-flex min-h-11 items-center justify-center text-sm font-medium text-link underline">
        Back to log in
      </Link>
    </>
  );
}
