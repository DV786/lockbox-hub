import type { Page } from "@playwright/test";
import { expect, test } from "./test-session";

const option = (page: Page, name: string) => page.getByRole("radio", { name });
const save = (page: Page) => page.getByRole("button", { name: "Save settings" });

test.beforeEach(async ({ page }) => {
  await page.route("**/api/auth/session", (route) => route.fulfill({ json: { expiresIn: 3600 } }));
});

test("saves a shorter timeout and cuts the other sessions to it", async ({ page, context, session }) => {
  await session.addSession(20 * 60);
  await session.addSession(30);
  await session.logIn(context);
  await page.goto("/settings");

  await expect(page.getByRole("heading", { level: 1, name: "Settings" })).toBeVisible();
  await expect(option(page, "1 day")).toBeChecked();
  await expect(save(page)).toBeDisabled();

  await option(page, "1 hour").check();
  await save(page).click();
  await expect(page.getByRole("status").filter({ hasText: "Settings saved." })).toBeVisible();
  await expect(save(page)).toBeDisabled();
  expect(await session.timeout()).toBe("1h");
  // This one, saved just now, and the long one end within the hour. The short one is not made longer.
  const [short, first, second] = await session.sessionMinutes();
  expect(short).toBeLessThanOrEqual(30);
  for (const minutes of [first, second]) {
    expect(minutes).toBeGreaterThan(55);
    expect(minutes).toBeLessThanOrEqual(60);
  }

  await page.reload();
  await expect(option(page, "1 hour")).toBeChecked();

  // A longer timeout does not lengthen the other sessions.
  await option(page, "1 day").check();
  await save(page).click();
  await expect.poll(session.timeout).toBe("1d");
  await expect.poll(async () => (await session.sessionMinutes()).filter((minutes) => minutes > 60).length).toBe(1);
});

test("on a phone the links are behind a menu", async ({ page, context, session }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await session.logIn(context);
  await page.goto("/activity");
  const menu = page.getByRole("button", { name: "Menu" });
  const link = page.getByRole("link", { name: "Settings" });
  await expect(link).toBeHidden();

  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(link).toBeHidden();

  await menu.click();
  await link.click();
  await expect(page.getByRole("heading", { level: 1, name: "Settings" })).toBeVisible();
  await expect(link).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
