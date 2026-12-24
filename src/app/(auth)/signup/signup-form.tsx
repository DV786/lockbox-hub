"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Banner } from "@/components/banner";
import { Button } from "@/components/button";
import { Checkbox } from "@/components/checkbox";
import { PasswordField } from "@/components/password-field";
import { ResendVerification } from "@/components/resend-verification";
import { TextField } from "@/components/text-field";
import { EMAIL_PATTERN } from "@/lib/validation/email";
import { buildSignupRequest } from "./build-request";

// Copy: docs/V1/UI_DESIGN.md 4.1.
const TAKEN = "We could not create this account. Try a different email or log in.";
const LIMITED = "Too many attempts. Try again in a few minutes.";
const FAILED = "Something went wrong. Check your connection and try again.";

const linkClass = "inline-flex min-h-11 items-center justify-center text-sm font-medium text-link underline";
const noSubscribe = () => () => {};

export function SignupForm() {
  // False in the server HTML. Submitting before React is ready would post the form natively.
  const ready = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  // Read at submit time, so the password is never held in React state.
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [mismatch, setMismatch] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    const email = emailRef.current!.value;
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
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(await buildSignupRequest(email, password)),
      });
      if (response.status === 201) return setSentTo(email.trim().toLowerCase());
      setError(response.status === 409 ? TAKEN : response.status === 429 ? LIMITED : FAILED);
    } catch {
      setError(FAILED);
    }
    setLoading(false);
  }

  if (sentTo) {
    return (
      <>
        {/* Focus moves here, so a screen reader hears that the screen changed. */}
        <h1 ref={(node) => node?.focus()} tabIndex={-1} className="text-center text-[32px] leading-tight font-semibold">
          Check your email
        </h1>
        <p className="text-center break-words">We sent a link to {sentTo}. Open it to verify your account.</p>
        <ResendVerification email={sentTo} />
        <Link href="/login" className={linkClass}>
          Back to log in
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="text-center text-[32px] leading-tight font-semibold">Create your account</h1>
      {/* method="post" keeps the fields out of the URL even if the form were ever sent natively. */}
      <form method="post" onSubmit={submit} className="flex flex-col gap-4">
        {error && <Banner variant="danger">{error}</Banner>}
        <TextField
          ref={emailRef}
          label="Email"
          type="email"
          autoComplete="email"
          // The server needs a dot in the domain, which the browser's own email check does not.
          pattern={EMAIL_PATTERN}
          maxLength={254}
          required
        />
        <PasswordField ref={passwordRef} label="Master password" autoComplete="new-password" required />
        <PasswordField
          ref={confirmRef}
          label="Confirm master password"
          autoComplete="new-password"
          error={mismatch ? "Passwords do not match." : undefined}
          onChange={() => setMismatch(false)}
          required
        />
        <Banner variant="warning">
          If you forget your master password, you can reset it by email, but your saved logins will be deleted. We
          cannot recover them.
        </Banner>
        <Checkbox label="I understand my saved logins will be deleted if I reset my master password." required />
        <Button type="submit" disabled={!ready} loading={loading}>
          {loading ? "Creating account..." : "Create account"}
        </Button>
      </form>
      <Link href="/login" className={linkClass}>
        Already have an account? Log in
      </Link>
    </>
  );
}
