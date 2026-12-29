"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Banner } from "@/components/banner";
import { Button } from "@/components/button";
import { PasswordField } from "@/components/password-field";
import { ResendVerification } from "@/components/resend-verification";
import { TextField } from "@/components/text-field";
import { announceSessionEnd } from "@/components/session-ended";
import { clearClipboard } from "@/lib/clipboard";
import { clearVaultKey } from "@/lib/crypto/key-store";
import { logIn, type LoginResult } from "./log-in";

// Copy: docs/V1/UI_DESIGN.md 4.3.
const MESSAGES = {
  wrong: "Email or master password is incorrect.",
  unverified: "Verify your email before you log in.",
  limited: "Too many attempts. Try again in a few minutes.",
  failed: "Something went wrong. Check your connection and try again.",
} as const;

const linkClass = "inline-flex min-h-11 items-center justify-center text-sm font-medium text-link underline";
const noSubscribe = () => () => {};

const NOTICES = {
  expired: "You were logged out for your safety. Log in again.",
  locked: "Log in again to open your vault.",
  reset: "Your master password was reset. Log in with your new one.",
} as const;

export function LoginForm({ notice }: { notice?: keyof typeof NOTICES }) {
  const router = useRouter();
  // False in the server HTML. Submitting before React is ready would post the form natively.
  const ready = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ result: Exclude<LoginResult, "ok">; email: string }>();

  // A server redirect arrives here without a page load, so anything left from the last session is dropped now.
  useEffect(() => {
    clearVaultKey();
    void clearClipboard();
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const email = emailRef.current!.value;
    const password = passwordRef.current!.value;
    setError(undefined);
    setLoading(true);

    let result: LoginResult;
    try {
      // Argon2id holds the main thread for a moment, so let the loading state paint first.
      await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
      result = await logIn(email, password);
    } catch {
      result = "failed";
    }
    // Client-side navigation: a full page load would drop the vault key.
    if (result === "ok") {
      // The cookie now names this log in, so tabs still open on an earlier one lock.
      announceSessionEnd();
      return router.push("/vault");
    }
    setError({ result, email });
    setLoading(false);
  }

  return (
    <>
      <h1 className="text-center text-[32px] leading-tight font-semibold">Log in</h1>
      {notice && !error && <Banner variant="info">{NOTICES[notice]}</Banner>}
      {error && <Banner variant="danger">{MESSAGES[error.result]}</Banner>}
      {/* Outside the login form: it is a form of its own. */}
      {error?.result === "unverified" && <ResendVerification email={error.email} />}
      <form method="post" onSubmit={submit} className="flex flex-col gap-4">
        <TextField ref={emailRef} label="Email" type="email" autoComplete="email" maxLength={254} required />
        <PasswordField ref={passwordRef} label="Master password" autoComplete="current-password" required />
        <Button type="submit" disabled={!ready} loading={loading}>
          {loading ? "Logging in..." : "Log in"}
        </Button>
      </form>
      <div className="flex flex-col">
        <Link href="/reset" className={linkClass}>
          Forgot master password?
        </Link>
        <Link href="/signup" className={linkClass}>
          Create an account
        </Link>
      </div>
    </>
  );
}
