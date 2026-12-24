import { randomUUID } from "node:crypto";
import type { Page } from "@playwright/test";
import { expect, test } from "./test-session";

// The test server has no Gmail settings (playwright.config.ts), so no real email is sent.
const SENT = "If this email has an account, we sent a reset link. The link expires in 30 minutes.";

// Each test counts as its own visitor, so runs do not use up each other's limit.
test.beforeEach(async ({ page }) => {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": randomUUID() });
});

async function ask(page: Page, email: string) {
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByRole("status").filter({ hasText: SENT })).toBeVisible();
}

test("goes from log in to the reset page and back", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("link", { name: "Forgot master password?" }).click();
  await expect(page.getByRole("heading", { name: "Forgot master password?" })).toBeVisible();

  await ask(page, `nobody-${randomUUID()}@example.com`);
  if (process.env.SHOTS) {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.screenshot({ path: `${process.env.SHOTS}/reset-320.png` });
  }

  await page.getByRole("link", { name: "Back to log in" }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test("makes a 30 minute token, and only the newest one stays", async ({ page, session }) => {
  await page.goto("/reset");
  await ask(page, session.email);
  // Made after the reply, so wait for it.
  await expect.poll(async () => (await session.resetTokens()).length).toBe(1);
  const [first] = await session.resetTokens();
  expect(first.minutes).toBeGreaterThan(28);
  // The app sets the expiry with its own clock, which can be a little ahead of the database's.
  expect(first.minutes).toBeLessThan(30.1);

  await ask(page, session.email);
  await expect.poll(async () => (await session.resetTokens()).map((t) => t.hash)).not.toContain(first.hash);
  expect(await session.resetTokens()).toHaveLength(1);
});

test("works for an account whose email was never verified", async ({ page, session }) => {
  await session.unverify();
  await page.goto("/reset");
  await ask(page, session.email);
  await expect.poll(async () => (await session.resetTokens()).length).toBe(1);
});
