import type { Page } from "@playwright/test";
import { expect, test } from "./test-session";

const DARK = "rgb(11, 15, 25)";
const LIGHT = "rgb(248, 250, 252)";
const body = (page: Page) => page.locator("body");
const shot = async (page: Page, file: string) => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${file}.png` });
};

test.beforeEach(async ({ page, context, session }) => {
  await page.route("**/api/auth/session", (route) => route.fulfill({ json: { expiresIn: 3600 } }));
  await session.logIn(context);
  await page.goto("/settings");
});

test("the top bar button switches the theme and keeps it", async ({ page, session }) => {
  await expect(body(page)).toHaveCSS("background-color", DARK);
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(body(page)).toHaveCSS("background-color", LIGHT);
  await expect(page.getByRole("radio", { name: "Light" })).toBeChecked();
  await expect.poll(session.theme).toBe("light");
  await shot(page, "settings-light");

  // The server renders it, so there is no dark flash on the next load.
  const html = await (await page.reload())!.text();
  expect(html).toContain('data-theme="light"');
  await expect(body(page)).toHaveCSS("background-color", LIGHT);

  // Pages for signed-out people are always dark.
  await page.goto("/login");
  await expect(body(page)).toHaveCSS("background-color", DARK);
});

test("Settings previews a theme and only saving keeps it", async ({ page, session }) => {
  const light = page.getByRole("radio", { name: "Light" });
  await light.check();
  await expect(body(page)).toHaveCSS("background-color", LIGHT);
  expect(await session.theme()).toBe("dark");

  await page.getByRole("link", { name: "Activity" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Activity" })).toBeVisible();
  await expect(body(page)).toHaveCSS("background-color", DARK);

  await page.getByRole("link", { name: "Settings" }).click();
  await light.check();
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Settings saved." })).toBeVisible();
  expect(await session.theme()).toBe("light");
  await page.getByRole("link", { name: "Activity" }).click();
  await expect(body(page)).toHaveCSS("background-color", LIGHT);
  await shot(page, "activity-light");

  // Cards are lifted in the light theme only.
  await session.addEvent("login_success");
  await page.setViewportSize({ width: 320, height: 640 });
  await page.reload();
  const card = page.getByRole("listitem").first();
  await expect(card).toHaveCSS("box-shadow", /15, 23, 42/);
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(card).not.toHaveCSS("box-shadow", /15, 23, 42/);
});

test("a failed switch goes back and says so", async ({ page }) => {
  await page.route("**/api/settings", (route) => route.fulfill({ status: 500, json: {} }));
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Something went wrong." })).toBeVisible();
  await expect(body(page)).toHaveCSS("background-color", DARK);
});
