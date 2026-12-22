import { expect, test } from "./test-session";

const heading = "Your logins";

test("without a session cookie the vault redirects to log in", async ({ page, request }) => {
  const response = await request.get("/vault", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers()["location"]).toContain("/login");
  expect(response.headers()["x-frame-options"]).toBe("DENY");

  await page.goto("/vault");
  await expect(page).toHaveURL(/\/login$/);
});

test("a made up cookie does not open the vault", async ({ page, context }) => {
  await context.addCookies([{ name: "session", value: "made-up", domain: "localhost", path: "/" }]);
  await page.goto("/vault");
  await expect(page).toHaveURL(/\/login\?expired=1$/);
  await expect(page.getByRole("heading", { name: heading })).toHaveCount(0);
});

test("a live session opens the vault until it expires", async ({ page, context, session }) => {
  await session.logIn(context);
  // The page reports activity when it opens. Wait for that reply: if it were still on its way when the
  // session expires, the page would log itself out and drop the cookie before the next visit.
  const reported = page.waitForResponse("**/api/auth/session");
  await page.goto("/vault");
  await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  await reported;

  await session.expire();
  await page.goto("/vault");
  await expect(page).toHaveURL(/\/login\?expired=1$/);
});
