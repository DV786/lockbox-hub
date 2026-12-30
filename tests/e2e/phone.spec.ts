// The phone layout at 320px (docs/V1/UI_DESIGN.md 3.2, 4.6 and 8).
import type { BrowserContext, Page } from "@playwright/test";
import { fakeLogin, logIn } from "./fake-login";
import { addLogin, expect, test, type TestSession } from "./test-session";

test.use({ viewport: { width: 320, height: 640 } });

const NAME = "A-very-long-login-name-without-any-spaces-at-all-to-wrap";
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const box = async (page: Page, name: string, role: "link" | "button" = "button") =>
  (await page.getByRole(role, { name, exact: true }).boundingBox())!;

async function openWithLogins(page: Page, context: BrowserContext, session: TestSession, count: number) {
  await session.logIn(context);
  const { vaultKey } = await fakeLogin(page);
  for (let i = 0; i < count; i++) {
    await addLogin(session, vaultKey, { name: `${NAME} ${i}`, website: "", username: `${NAME}@example.com`, password: "secret" });
  }
  await logIn(page);
  await expect(page.getByRole("link", { name: new RegExp(NAME) })).toHaveCount(count);
}

test("adds a login with a floating button that covers nothing", async ({ page, context, session }) => {
  await openWithLogins(page, context, session, 12);
  await expect(page.getByRole("link", { name: "Add login" })).toHaveCount(1);
  expect(await box(page, "Add login", "link")).toEqual({ x: 320 - 16 - 56, y: 640 - 16 - 56, width: 56, height: 56 });

  // Scrolled to the end, the last login is above the button.
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  const last = (await page.getByRole("link", { name: new RegExp(NAME) }).last().boundingBox())!;
  expect(last.y + last.height).toBeLessThanOrEqual((await box(page, "Add login", "link")).y);

  // A message sits above the button, not on it.
  await page.getByRole("link", { name: new RegExp(NAME) }).first().click();
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Copy username" }).click();
  const message = page.getByRole("status").filter({ hasText: "Username copied." }).locator("div");
  // Here there is no floating button, so the message is at the bottom.
  const low = (await message.boundingBox())!;
  expect(low.y + low.height).toBe(640 - 16);
  await page.getByRole("link", { name: "Back to vault" }).click();
  // Measured once the list is on screen.
  await expect(page.getByRole("link", { name: "Add login" })).toBeVisible();
  const toast = (await message.boundingBox())!;
  expect(toast.y + toast.height).toBeLessThanOrEqual((await box(page, "Add login", "link")).y);

  await page.getByRole("link", { name: "Add login" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Add login" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Add login" })).toHaveCount(0);
});

test("fits long values and twice the text size", async ({ page, context, session }) => {
  await openWithLogins(page, context, session, 1);
  await page.getByRole("link", { name: new RegExp(NAME) }).click();
  // A long username wraps beside its button, and nothing runs off the screen.
  const copy = await box(page, "Copy username");
  const username = (await page.getByText(`${NAME}@example.com`, { exact: true }).boundingBox())!;
  expect(username.x + username.width).toBeLessThanOrEqual(copy.x);
  expect(copy.width).toBeGreaterThanOrEqual(44);
  expect(await sideways(page)).toBeLessThanOrEqual(0);

  const doubled = () => page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  await page.getByRole("link", { name: "Edit" }).click();
  await expect(page.getByRole("button", { name: "Generate" })).toBeVisible();
  await doubled();
  expect(await sideways(page)).toBeLessThanOrEqual(0);
});
