import type { Page } from "@playwright/test";
import { expect, test } from "./test-session";
import { argon2id } from "hash-wasm";

// The API is faked. The wrapped key is built here the way docs/DESIGN.md 4.1 describes, so the page
// has to derive the same wrap key to open it. Weakest allowed settings, to keep the test quick.
const PASSWORD = "correct horse battery staple";
const kdfParams = { memoryKiB: 19 * 1024, iterations: 2, parallelism: 1 };
const salt = Buffer.alloc(16, 3);

async function wrappedVaultKey() {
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
  return Buffer.concat([iv, new Uint8Array(wrapped)]).toString("base64");
}

async function fakeApi(page: Page, status: number) {
  const bodies: string[] = [];
  const wrapped = await wrappedVaultKey();
  await page.route("**/api/auth/login/params", (route) => {
    bodies.push(route.request().postData() ?? "");
    return route.fulfill({ json: { kdfSalt: salt.toString("base64"), kdfParams } });
  });
  await page.route("**/api/auth/login", (route) => {
    bodies.push(route.request().postData() ?? "");
    return route.fulfill({ status, json: status === 200 ? { wrappedVaultKey: wrapped } : { error: "x" } });
  });
  return bodies;
}

async function logIn(page: Page, password = PASSWORD) {
  await page.goto("/login");
  await page.getByLabel("Email").fill("person@example.com");
  await page.getByLabel("Master password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

test("opens the vault without sending the password or storing anything", async ({ page, context, session }) => {
  // The faked log in sets no cookie, and the vault page needs one.
  await session.logIn(context);
  const problems: string[] = [];
  page.on("console", (m) => {
    // /reset does not exist until F, and Next.js prefetches links to it. Remove this exception then.
    if (new URL(m.location().url || page.url()).pathname === "/reset") return;
    if (m.type() === "error" || m.text().includes(PASSWORD)) problems.push(m.text());
  });
  const bodies = await fakeApi(page, 200);
  await logIn(page);

  await expect(page).toHaveURL(/\/vault$/);
  await expect(page.getByRole("heading", { name: "Your logins" })).toBeVisible();
  expect(bodies).toHaveLength(2);
  expect(bodies.join()).not.toContain(PASSWORD);
  const stored = await page.evaluate(async () => ({
    local: localStorage.length,
    session: sessionStorage.length,
    databases: (await indexedDB.databases()).length,
  }));
  expect(stored).toEqual({ local: 0, session: 0, databases: 0 });
  expect(problems).toEqual([]);
});

for (const [status, message] of [
  [401, "Email or master password is incorrect."],
  [429, "Too many attempts. Try again in a few minutes."],
  [500, "Something went wrong. Check your connection and try again."],
] as const) {
  test(`shows the message for a ${status} reply`, async ({ page }) => {
    await fakeApi(page, status);
    await logIn(page);
    await expect(page.getByRole("alert").filter({ hasText: message })).toBeVisible();
    await expect(page.getByRole("button", { name: "Log in" })).toBeEnabled();
    await expect(page).toHaveURL(/\/login$/);
  });
}

test("an unverified account can ask for a new link", async ({ page }) => {
  await fakeApi(page, 403);
  const resends: unknown[] = [];
  await page.route("**/api/auth/resend", (route) => {
    resends.push(route.request().postDataJSON());
    return route.fulfill({ json: {} });
  });
  await logIn(page);

  await expect(page.getByRole("alert").filter({ hasText: "Verify your email before you log in." })).toBeVisible();
  await page.getByRole("button", { name: "Resend" }).click();
  await expect(page.getByText("If this email needs verification, we sent a new link.")).toBeVisible();
  expect(resends).toEqual([{ email: "person@example.com" }]);
});

test.beforeEach(async ({ page }) => {
  await page.route("**/api/auth/session", (route) => route.fulfill({ json: { expiresIn: 3600 } }));
});
