import { expect, test } from "@playwright/test";

test("home page shows the app name", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Lockbox Hub");
  await expect(page.getByRole("heading", { name: "Lockbox Hub" })).toBeVisible();
});
