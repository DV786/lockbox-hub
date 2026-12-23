import type { Page } from "@playwright/test";
import { expect, test } from "./test-session";

const CHROME = "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";
const rows = (page: Page) => page.getByRole("table").getByRole("row");

test.beforeEach(async ({ page }) => {
  await page.route("**/api/auth/session", (route) => route.fulfill({ json: { expiresIn: 3600 } }));
});

test("says when there is nothing yet", async ({ page, context, session }) => {
  await session.logIn(context);
  await page.goto("/activity");
  await expect(page.getByRole("heading", { level: 1, name: "Activity" })).toBeVisible();
  await expect(page.getByText("These events are recorded for your account.")).toBeVisible();
  await expect(page.getByText("No activity yet.")).toBeVisible();
});

test("lists your own events, newest first, as a table and as cards", async ({ page, context, session }) => {
  await session.addEvent("login_failure", { minutesAgo: 30, userAgent: "curl/8.0", ip: "unknown" });
  await session.addEvent("login_success", { minutesAgo: 20, userAgent: CHROME, ip: "203.0.113.5" });
  await session.addEvent("password_viewed", { minutesAgo: 10, userAgent: CHROME, ip: "203.0.113.5" });
  await session.addEvent("password_copied", { minutesAgo: 0, userAgent: CHROME, ip: "203.0.113.5" });
  await session.logIn(context);
  await page.goto("/activity");

  await expect(rows(page)).toHaveText([
    /EventTimeDevice/,
    /^Password copied.*\d.*Chrome, 203\.0\.113\.5$/,
    /^Password viewed/,
    /^Logged in/,
    /^Failed login attempt.*Unknown browser$/,
  ]);

  await page.setViewportSize({ width: 320, height: 640 });
  await expect(page.getByRole("table")).toBeHidden();
  await expect(page.getByRole("listitem")).toHaveCount(4);
  await expect(page.getByRole("listitem").first()).toContainText("Password copied");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("shows the latest 100", async ({ page, context, session }) => {
  await session.addEvent("login_failure", { minutesAgo: 60 });
  await session.addEvent("login_success", { minutesAgo: 1, count: 100 });
  await session.logIn(context);
  await page.goto("/activity");
  await expect(rows(page)).toHaveCount(101);
  await expect(page.getByRole("table")).not.toContainText("Failed login attempt");
});

test("the top bar link keeps the vault open", async ({ page, session }) => {
  await page.route("**/api/vault/items", (route) => route.fulfill({ json: { items: [] } }));
  await session.openVault(page);
  const link = page.getByRole("link", { name: "Activity" });
  await link.click();
  await expect(page.getByRole("heading", { level: 1, name: "Activity" })).toBeVisible();
  await expect(link).toHaveAttribute("aria-current", "page");

  await page.getByRole("link", { name: "Lockbox Hub" }).click();
  await expect(page).toHaveURL(/\/vault$/);
});
