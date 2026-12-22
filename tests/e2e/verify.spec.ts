import { expect, test, type Page } from "@playwright/test";

// The API is faked here, so nothing is read from or written to the database.
const URL = `/verify/${"a".repeat(43)}`;

async function fakeApi(page: Page, path: string, statuses: number[]) {
  const bodies: unknown[] = [];
  await page.route(`**/api/auth/${path}`, async (route) => {
    bodies.push(route.request().postDataJSON());
    await route.fulfill({ status: statuses[Math.min(bodies.length, statuses.length) - 1], json: {} });
  });
  return bodies;
}

test("a good link is verified once", async ({ page }) => {
  const bodies = await fakeApi(page, "verify", [200]);
  await page.goto(URL);
  await expect(page.getByText("Your email is verified. Log in to continue.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
  expect(bodies).toEqual([{ token: "a".repeat(43) }]);
});

test("a dead link offers a new one", async ({ page }) => {
  await fakeApi(page, "verify", [400]);
  const resends = await fakeApi(page, "resend", [200]);
  await page.goto(URL);

  await expect(page.getByText("This link is no longer valid. Request a new one.")).toBeVisible();
  await page.getByLabel("Email").fill("person@example.com");
  await page.getByRole("button", { name: "Resend" }).click();
  await expect(page.getByText("If this email needs verification, we sent a new link.")).toBeVisible();
  expect(resends).toEqual([{ email: "person@example.com" }]);
});

test("resend says when there were too many attempts", async ({ page }) => {
  await fakeApi(page, "verify", [400]);
  await fakeApi(page, "resend", [429]);
  await page.goto(URL);
  await page.getByLabel("Email").fill("person@example.com");
  await page.getByRole("button", { name: "Resend" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Too many attempts." })).toBeVisible();
});

test("a server error can be retried", async ({ page }) => {
  await fakeApi(page, "verify", [500, 200]);
  await page.goto(URL);
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByText("Your email is verified. Log in to continue.")).toBeVisible();
});
