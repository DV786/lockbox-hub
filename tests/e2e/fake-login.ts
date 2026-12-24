// A log in with a faked server and real cryptography. The wrapped key is built the way docs/V1/DESIGN.md 4.1
// describes, so the page has to derive the same wrap key to open it. Weakest allowed settings, for speed.
import type { Page } from "@playwright/test";
import { argon2id } from "hash-wasm";

export const PASSWORD = "correct horse battery staple";
const kdfParams = { memoryKiB: 19 * 1024, iterations: 2, parallelism: 1 };
const salt = Buffer.alloc(16, 3);

async function makeVaultKey() {
  const master = await argon2id({
    password: PASSWORD,
    salt,
    memorySize: kdfParams.memoryKiB,
    iterations: kdfParams.iterations,
    parallelism: kdfParams.parallelism,
    hashLength: 32,
    outputType: "binary",
  });
  const base = await crypto.subtle.importKey("raw", new Uint8Array(master), "HKDF", false, ["deriveKey"]);
  const wrapKey = await crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(0), info: new TextEncoder().encode("wrap") },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["wrapKey"],
  );
  const vaultKey = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt"]);
  const iv = new Uint8Array(12).fill(5);
  const wrapped = await crypto.subtle.wrapKey("raw", vaultKey, wrapKey, { name: "AES-GCM", iv });
  return { vaultKey, wrapped: Buffer.concat([iv, new Uint8Array(wrapped)]).toString("base64") };
}

export async function fakeLogin(page: Page, status = 200) {
  const bodies: string[] = [];
  const { vaultKey, wrapped } = await makeVaultKey();
  await page.route("**/api/auth/login/params", (route) => {
    bodies.push(route.request().postData() ?? "");
    return route.fulfill({ json: { kdfSalt: salt.toString("base64"), kdfParams } });
  });
  await page.route("**/api/auth/login", (route) => {
    bodies.push(route.request().postData() ?? "");
    return route.fulfill({ status, json: status === 200 ? { wrappedVaultKey: wrapped } : { error: "x" } });
  });
  return { bodies, vaultKey };
}

export async function logIn(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill("person@example.com");
  await page.getByLabel("Master password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
}
