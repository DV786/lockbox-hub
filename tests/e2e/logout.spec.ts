import { expect, test } from "./test-session";

// The API is faked. The session is real, so the vault page opens.
test("log out goes to the log in page", async ({ page }) => {
  let calls = 0;
  await page.route("**/api/auth/logout", (route) => {
    calls++;
    return route.fulfill({ json: {} });
  });
  await page.goto("/vault");
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect(calls).toBe(1);
});

test("a failed log out says so and stays", async ({ page }) => {
  await page.route("**/api/auth/logout", (route) => route.fulfill({ status: 500, json: {} }));
  await page.goto("/vault");
  const button = page.getByRole("button", { name: "Log out" });
  await button.click();
  await expect(page.getByRole("alert").filter({ hasText: "Something went wrong." })).toBeVisible();
  await expect(button).toBeEnabled();
  await expect(page).toHaveURL(/\/vault$/);
});

test.beforeEach(async ({ page, context, session }) => {
  await session.logIn(context);
  await page.route("**/api/auth/session", (route) => route.fulfill({ json: { expiresIn: 3600 } }));
});
