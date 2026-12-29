"use client";

import Link from "next/link";
import { useState } from "react";
import { Banner } from "@/components/banner";
import { Button, buttonClass } from "@/components/button";
import { ResendVerification } from "@/components/resend-verification";
import { Spinner } from "@/components/spinner";

// Copy: docs/V1/UI_DESIGN.md 4.2.
export function VerifyStatus({ token }: { token: string }) {
  const [status, setStatus] = useState<"ready" | "verifying" | "verified" | "invalid" | "failed">("ready");

  // Only on a press: a mail scanner that opens the link and runs its scripts must not verify the account.
  async function verify() {
    setStatus("verifying");
    try {
      const response = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      setStatus(response.ok ? "verified" : response.status === 400 ? "invalid" : "failed");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <>
      <h1 className="text-center text-[32px] leading-tight font-semibold">Verify email</h1>
      {status === "ready" && (
        <>
          <p className="text-center">Press the button to verify your email.</p>
          <Button onClick={() => void verify()}>Verify email</Button>
        </>
      )}
      {status === "verifying" && <Spinner label="Verifying..." />}
      {status === "verified" && (
        <>
          <p role="status" className="text-center">
            Your email is verified. Log in to continue.
          </p>
          <Link href="/login" className={buttonClass()}>
            Log in
          </Link>
        </>
      )}
      {status === "invalid" && (
        <>
          <p role="alert" className="text-center">
            This link is no longer valid. Request a new one.
          </p>
          <ResendVerification />
        </>
      )}
      {status === "failed" && (
        <>
          <Banner variant="danger">Something went wrong. Check your connection and try again.</Banner>
          <Button onClick={() => void verify()}>Retry</Button>
        </>
      )}
    </>
  );
}
