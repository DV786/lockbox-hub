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

test("an activity ping that overlaps a save uses the new timeout", async ({ page, context, session }) => {
  await session.logIn(context);
  const [cookie] = await context.cookies();
  // Set as a header because the request client does not send Secure cookies over http.
  const headers = { cookie: `session=${cookie.value}` };
  await page.request.get("/api/auth/session", { headers });

  const commit = await session.holdTimeoutChange();
  const ping = page.request.post("/api/auth/session", { headers });
  // Long enough for the ping to be waiting on the save.
  await page.waitForTimeout(3000);
  await commit();

  expect((await (await ping).json()).expiresIn).toBe(3600);
  const [minutes] = await session.sessionMinutes();
  expect(minutes).toBeLessThanOrEqual(60);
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

  // Closing from inside the menu gives the focus back to its button.
  await menu.click();
  await link.focus();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();

  await menu.click();
  await link.click();
  await expect(page.getByRole("heading", { level: 1, name: "Settings" })).toBeVisible();
  await expect(link).toBeHidden();

  // Any other page change closes it too.
  await menu.click();
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1, name: "Activity" })).toBeVisible();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
