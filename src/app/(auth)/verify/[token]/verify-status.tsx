"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Banner } from "@/components/banner";
import { Button, buttonClass } from "@/components/button";
import { ResendVerification } from "@/components/resend-verification";
import { Spinner } from "@/components/spinner";

// Copy: docs/V1/UI_DESIGN.md 4.2.
export function VerifyStatus({ token }: { token: string }) {
  const [status, setStatus] = useState<"verifying" | "verified" | "invalid" | "failed">("verifying");
  const started = useRef(false);

  const verify = useCallback(async () => {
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
  }, [token]);

  useEffect(() => {
    // The token works once, and React runs effects twice in development.
    if (started.current) return;
    started.current = true;
    void verify();
  }, [verify]);

  return (
    <>
      <h1 className="text-center text-[32px] leading-tight font-semibold">Verify email</h1>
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
          <Button
            onClick={() => {
              setStatus("verifying");
              void verify();
            }}
          >
            Retry
          </Button>
        </>
      )}
    </>
  );
}
