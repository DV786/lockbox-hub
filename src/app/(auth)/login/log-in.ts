// Browser only: the master password stays here; the server gets the auth key (docs/V1/DESIGN.md 4.3).
import "client-only";

import { splitMasterKey } from "@/lib/crypto/hkdf";
import { deriveMasterKey } from "@/lib/crypto/kdf";
import { setVaultKey } from "@/lib/crypto/key-store";
import { unwrapVaultKey } from "@/lib/crypto/vault-key";

const fromBase64 = (value: string) => Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));

const post = (path: string, body: unknown) =>
  fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export type LoginResult = "ok" | "wrong" | "unverified" | "limited" | "failed";

// 400 means input the server cannot accept (such as an email with no dot), so it is a wrong detail too.
const failures: Record<number, LoginResult> = { 400: "wrong", 401: "wrong", 403: "unverified", 429: "limited" };

export async function logIn(email: string, password: string): Promise<LoginResult> {
  const paramsResponse = await post("/api/auth/login/params", { email });
  if (!paramsResponse.ok) return failures[paramsResponse.status] ?? "failed";
  const { kdfSalt, kdfParams } = await paramsResponse.json();

  // deriveMasterKey refuses settings that are too weak, so a tampered reply cannot make the key cheap to crack.
  const masterKey = await deriveMasterKey(password, fromBase64(kdfSalt), kdfParams);
  const { authKey, wrapKey } = await splitMasterKey(masterKey);

  const response = await post("/api/auth/login", { email, authKey: toBase64(authKey) });
  if (!response.ok) return failures[response.status] ?? "failed";
  const { wrappedVaultKey } = await response.json();

  setVaultKey(await unwrapVaultKey(wrapKey, fromBase64(wrappedVaultKey)));
  return "ok";
}
