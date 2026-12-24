"use client";

import { useRef, useState, type FormEvent } from "react";
import { EMAIL_PATTERN } from "@/lib/validation/email";
import { Banner } from "./banner";
import { Button } from "./button";
import { TextField } from "./text-field";

// Copy: docs/V1/UI_DESIGN.md 4.1 and 4.2. Without an email prop the user types one.
export function ResendVerification({ email }: { email?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<"sent" | "limited" | "failed">();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setResult(undefined);
    setLoading(true);
    try {
      const response = await fetch("/api/auth/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email ?? inputRef.current!.value }),
      });
      setResult(response.ok ? "sent" : response.status === 429 ? "limited" : "failed");
    } catch {
      setResult("failed");
    }
    setLoading(false);
  }

  return (
    <form method="post" onSubmit={submit} className="flex flex-col gap-4">
      {email === undefined && (
        <TextField
          ref={inputRef}
          label="Email"
          type="email"
          autoComplete="email"
          pattern={EMAIL_PATTERN}
          maxLength={254}
          required
        />
      )}
      <Button type="submit" variant="secondary" loading={loading}>
        Resend
      </Button>
      {result === "limited" && <Banner variant="danger">Too many attempts. Try again in a few minutes.</Banner>}
      {result === "failed" && (
        <Banner variant="danger">Something went wrong. Check your connection and try again.</Banner>
      )}
      {/* Always present, so the result is announced when it appears. */}
      <p role="status" className="text-center text-sm text-text-muted empty:hidden">
        {result === "sent" ? "If this email needs verification, we sent a new link." : ""}
      </p>
    </form>
  );
}
