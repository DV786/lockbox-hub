import type { Page } from "@playwright/test";
import { expect, test, type TestSession } from "./test-session";

// Real cryptography and the real list API; only the log in replies are faked.
async function addLogin(session: TestSession, key: CryptoKey, login: Record<string, string>) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(JSON.stringify(login));
  await session.addItem(new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data)), iv);
}

// Opens the vault again without a reload, which would lose the key.
async function reopen(page: Page) {
  await page.getByRole("link", { name: "Lockbox Hub" }).click();
}

test("shows names and websites in order, and marks a damaged item", async ({ page, session }) => {
  await page.route("**/api/vault/items", (route) => route.fulfill({ status: 500, json: {} }));
  const key = await session.openVault(page);
  await expect(page.getByRole("alert").filter({ hasText: "We could not load your logins." })).toBeVisible();

  await addLogin(session, key, { name: "Work email", url: "https://mail.example", username: "me", password: "s3cret-one" });
  await addLogin(session, key, { name: "Bank", url: "", username: "me", password: "s3cret-two" });
  await session.addItem(new Uint8Array(32), new Uint8Array(12));
  await page.unroute("**/api/vault/items");
  await page.getByRole("button", { name: "Retry" }).click();

  const rows = page.getByRole("listitem");
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText("Bank");
  await expect(rows.nth(1)).toContainText("Work email");
  await expect(rows.nth(1)).toContainText("https://mail.example");
  await expect(rows.nth(2)).toContainText("Could not open this item");
  await expect(page.locator("body")).not.toContainText("s3cret");
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  if (process.env.SHOTS) {
    await page.screenshot({ path: `${process.env.SHOTS}/vault-320.png` });
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.screenshot({ path: `${process.env.SHOTS}/vault-wide.png` });
  }
});

test("an empty vault invites the first login", async ({ page, session }) => {
  await session.openVault(page);
  await expect(page.getByRole("heading", { name: "No logins yet" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Add login" })).toHaveCount(1);
  await reopen(page);
  await expect(page).toHaveURL(/\/vault$/);
});

test("a reload loses the key, ends the session and asks to log in again", async ({ page, session }) => {
  await session.openVault(page);
  await expect(page.getByRole("heading", { name: "No logins yet" })).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL(/\/login\?locked=1$/);
  await expect(page.getByText("Log in again to open your vault.")).toBeVisible();
  expect(await session.exists()).toBe(false);
});

test.beforeEach(async ({ page }) => {
  await page.route("**/api/auth/session", (route) => route.fulfill({ json: { expiresIn: 3600 } }));
});
