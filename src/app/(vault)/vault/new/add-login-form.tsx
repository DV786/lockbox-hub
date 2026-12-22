"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Banner } from "@/components/banner";
import { Button } from "@/components/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { setLeaveGuard } from "@/components/leave-guard";
import { leaveLocked } from "@/components/log-out";
import { PasswordField } from "@/components/password-field";
import { PasswordGenerator } from "@/components/password-generator";
import { TextField } from "@/components/text-field";
import { showToast } from "@/components/toast";
import { vaultChanged } from "@/components/vault-changed";
import { clearVaultKey, getVaultKey } from "@/lib/crypto/key-store";
import { isWebAddress, sealLogin, type Login } from "@/lib/vault/login";

function read(form: HTMLFormElement): Login {
  const data = new FormData(form);
  const field = (name: keyof Login) => String(data.get(name) ?? "");
  return { name: field("name").trim(), url: field("url").trim(), username: field("username"), password: field("password") };
}

const empty = { dirty: false, name: false, password: false, url: true };

// Copy: docs/UI_DESIGN.md 4.8 and 6.2.
export function AddLoginForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  // Only what the buttons and messages need: the typed values stay in the inputs.
  const [filled, setFilled] = useState(empty);
  const [left, setLeft] = useState({ name: false, url: false, password: false });
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [failed, setFailed] = useState(false);
  // Where the user was going when asked about unsaved changes.
  const [leaving, setLeaving] = useState<(() => void) | null>(null);

  useEffect(() => {
    if (!getVaultKey()) void leaveLocked();
  }, []);

  useEffect(() => {
    if (!filled.dirty) return;
    // Without a key the app is leaving for safety (timeout or log out), which must not be held back.
    const warn = (event: BeforeUnloadEvent) => {
      if (getVaultKey()) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    setLeaveGuard((proceed) => setLeaving(() => proceed));
    return () => {
      window.removeEventListener("beforeunload", warn);
      setLeaveGuard(null);
    };
  }, [filled.dirty]);

  function check() {
    const { name, url, username, password } = read(formRef.current!);
    setFilled({
      dirty: Boolean(name || url || username || password),
      name: Boolean(name),
      password: Boolean(password),
      url: !url || isWebAddress(url),
    });
  }

  function applyPassword(password: string) {
    passwordRef.current!.value = password;
    // Setting a value from code raises no input event.
    check();
    setGenerating(false);
    passwordRef.current!.focus();
  }

  function cancel() {
    const back = () => router.push("/vault");
    if (filled.dirty) return setLeaving(() => back);
    back();
  }

  function discard() {
    const proceed = leaving!;
    setLeaving(null);
    // Emptying the form removes the warnings before the page is left.
    formRef.current!.reset();
    setFilled(empty);
    setLeaveGuard(null);
    // After the effect above has removed its listener.
    setTimeout(proceed);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const login = read(event.currentTarget);
    const key = getVaultKey();
    if (!key) return leaveLocked();

    setFailed(false);
    setSaving(true);
    try {
      const response = await fetch("/api/vault/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(await sealLogin(key, login)),
      });
      if (response.status === 401) {
        clearVaultKey();
        return window.location.replace("/login?expired=1");
      }
      if (response.status === 201) {
        setLeaveGuard(null);
        showToast("Login saved.");
        vaultChanged();
        return router.push("/vault");
      }
    } catch {
      // Reported below.
    }
    setFailed(true);
    setSaving(false);
  }

  const leftField = (name: keyof typeof left) => () => setLeft((now) => ({ ...now, [name]: true }));

  return (
    <>
      {failed && <Banner variant="danger">Something went wrong. Check your connection and try again.</Banner>}
      <form ref={formRef} method="post" onSubmit={submit} onInput={check} className="flex flex-col gap-4">
        <TextField
          name="name"
          label="Name"
          placeholder="For example, Work email"
          maxLength={100}
          autoComplete="off"
          required
          onBlur={leftField("name")}
          error={left.name && !filled.name ? "Enter a name for this login." : undefined}
        />
        <TextField
          name="url"
          label="Website"
          placeholder="https://example.com"
          maxLength={2048}
          autoComplete="off"
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          onBlur={leftField("url")}
          error={left.url && !filled.url ? "Enter a full web address, like https://example.com." : undefined}
        />
        <TextField
          name="username"
          label="Username"
          maxLength={254}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
        />
        <PasswordField
          ref={passwordRef}
          onGenerate={() => setGenerating((open) => !open)}
          generating={generating}
          name="password"
          label="Password"
          maxLength={1000}
          autoComplete="off"
          required
          onBlur={leftField("password")}
          error={left.password && !filled.password ? "Enter a password or generate one." : undefined}
        />
        {generating && <PasswordGenerator onUse={applyPassword} />}
        <Button type="submit" disabled={!(filled.name && filled.password && filled.url)} loading={saving}>
          Save login
        </Button>
        <Button type="button" variant="secondary" onClick={cancel}>
          Cancel
        </Button>
      </form>
      {leaving && (
        <ConfirmDialog
          heading="Discard changes?"
          text="Your changes will not be saved."
          cancelLabel="Keep editing"
          confirmLabel="Discard"
          onCancel={() => setLeaving(null)}
          onConfirm={discard}
        />
      )}
    </>
  );
}
