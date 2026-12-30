// The tablet and desktop layouts (docs/V1/UI_DESIGN.md 2.4 and 4.6).
import type { BrowserContext, Page } from "@playwright/test";
import { fakeLogin, logIn } from "./fake-login";
import { addLogin, expect, test, type TestSession } from "./test-session";

async function openWithLogins(page: Page, context: BrowserContext, session: TestSession) {
  await session.logIn(context);
  const { vaultKey } = await fakeLogin(page);
  for (let i = 10; i < 30; i++) {
    await addLogin(session, vaultKey, { name: `Login ${i}`, website: "", username: "", password: "secret" });
  }
  await logIn(page);
  await expect(page.getByRole("link", { name: /Login \d/ })).toHaveCount(20);
}

test("on a desktop the list scrolls on its own and keeps its place", async ({ page, context, session }) => {
  await openWithLogins(page, context, session);
  await expect(page.getByText("Select a login to see its details.")).toBeVisible();
  const last = page.getByRole("link", { name: /Login \d/ }).last();

  await last.click();
  await expect(page.getByRole("button", { name: "Delete" })).toBeInViewport();
  await expect(last).toBeInViewport();
  await expect(page.getByRole("link", { name: "Add login" })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0);
});

test("on a tablet there is one centred column with taller rows", async ({ page, context, session }) => {
  await page.setViewportSize({ width: 900, height: 800 });
  await openWithLogins(page, context, session);
  const row = page.getByRole("link", { name: /Login \d/ }).first();
  expect(await row.boundingBox()).toMatchObject({ x: 150, width: 600, height: 64 });

  await row.click();
  await expect(page.getByRole("button", { name: "Delete" })).toBeVisible();
  // Edit and Delete sit together at their own width, at the left of the column.
  const edit = (await page.getByRole("link", { name: "Edit" }).boundingBox())!;
  const remove = (await page.getByRole("button", { name: "Delete" }).boundingBox())!;
  expect(edit.x).toBe(150);
  expect(remove.y).toBe(edit.y);
});
