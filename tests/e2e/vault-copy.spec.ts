import type { Page } from "@playwright/test";
import { addLogin, expect, test } from "./test-session";

const clipboard = (page: Page) => page.evaluate(() => navigator.clipboard.readText());
const copyUsername = (page: Page) => page.getByRole("button", { name: "Copy username" });
const copyPassword = (page: Page) => page.getByRole("button", { name: "Copy password" });

test.beforeEach(async ({ page, context, session }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.route("**/api/auth/session", (route) => route.fulfill({ json: { expiresIn: 3600 } }));
  await page.route("**/api/vault/items", (route) => route.fulfill({ status: 500, json: {} }));
  await page.clock.install();
  const key = await session.openVault(page);
  await addLogin(session, key, { name: "Bank", url: "", username: "me@bank", password: "bank-secret" });
  await page.unroute("**/api/vault/items");
  await page.getByRole("button", { name: "Retry" }).click();
  await page.getByRole("listitem").getByRole("link", { name: "Bank" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Bank" })).toBeVisible();
});

test("copies the username", async ({ page }) => {
  await copyUsername(page).click();
  await expect(page.getByRole("status").filter({ hasText: "Username copied." })).toBeVisible();
  expect(await clipboard(page)).toBe("me@bank");

  await page.clock.fastForward("31");
  await expect.poll(() => clipboard(page)).toBe("");
});

test("copies the password without showing it, and clears it", async ({ page }) => {
  await copyPassword(page).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  const toast = page.getByRole("status").filter({ hasText: "It will be cleared from your clipboard in 30 seconds." });
  await expect(toast).toBeVisible();
  await expect(page.locator("body")).not.toContainText("bank-secret");
  expect(await clipboard(page)).toBe("bank-secret");

  if (process.env.SHOTS) {
    await page.screenshot({ path: `${process.env.SHOTS}/copy-wide.png` });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.screenshot({ path: `${process.env.SHOTS}/copy-320.png` });
  }
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

  await page.clock.fastForward("31");
  await expect.poll(() => clipboard(page)).toBe("");
});

test("a second copy gets its own 30 seconds", async ({ page }) => {
  // Each copy is waited for, so its 30 seconds have started before the clock is moved.
  await copyPassword(page).click();
  await expect(page.getByText("Password copied.")).toBeVisible();
  await page.clock.fastForward("20");
  await copyUsername(page).click();
  await expect(page.getByText("Username copied.")).toBeVisible();
  await page.clock.fastForward("20");
  expect(await clipboard(page)).toBe("me@bank");
  await page.clock.fastForward("11");
  await expect.poll(() => clipboard(page)).toBe("");
});

test("an ended session found while loading clears the clipboard before leaving", async ({ page }) => {
  await copyPassword(page).click();
  await expect(page.getByText("Password copied.")).toBeVisible();
  await page.route("**/api/vault/items/*", (route) => route.fulfill({ status: 401, json: {} }));
  await page.getByRole("link", { name: "Edit" }).click();

  await expect(page).toHaveURL(/\/login\?expired=1$/);
  expect(await clipboard(page)).toBe("");
});

test("after a failed log out, opening a login leads to the log in page", async ({ page }) => {
  await page.route("**/api/auth/logout", (route) => route.fulfill({ status: 500, json: {} }));
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Something went wrong." })).toBeVisible();
  await page.getByRole("link", { name: "Edit" }).click();

  await expect(page).toHaveURL(/\/login\?locked=1$/);
});

test("records a password copy, and no username copy", async ({ page, session }) => {
  const id = page.url().split("/").pop();
  await copyUsername(page).click();
  await expect(page.getByText("Username copied.")).toBeVisible();
  await copyPassword(page).click();
  await expect.poll(session.events).toEqual([`password_copied ${id}`]);
});
