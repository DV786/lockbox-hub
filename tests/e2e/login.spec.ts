import { expect, test } from "./test-session";
import { fakeLogin, logIn, PASSWORD } from "./fake-login";

// The API is faked (fake-login.ts).

test("opens the vault without sending the password or storing anything", async ({ page, context, session }) => {
  // The faked log in sets no cookie, and the vault page needs one.
  await session.logIn(context);
  const problems: string[] = [];
  page.on("console", (m) => {
    // /reset does not exist until F, and Next.js prefetches links to it. Remove this exception then.
    if (new URL(m.location().url || page.url()).pathname === "/reset") return;
    if (m.type() === "error" || m.text().includes(PASSWORD)) problems.push(m.text());
  });
  const { bodies } = await fakeLogin(page);
  await logIn(page);

  await expect(page).toHaveURL(/\/vault$/);
  await expect(page.getByRole("heading", { name: "Vault", exact: true })).toBeVisible();
  expect(bodies).toHaveLength(2);
  expect(bodies.join()).not.toContain(PASSWORD);
  const stored = await page.evaluate(async () => ({
    local: localStorage.length,
    session: sessionStorage.length,
    databases: (await indexedDB.databases()).length,
  }));
  expect(stored).toEqual({ local: 0, session: 0, databases: 0 });
  expect(problems).toEqual([]);
});

for (const [status, message] of [
  [401, "Email or master password is incorrect."],
  [429, "Too many attempts. Try again in a few minutes."],
  [500, "Something went wrong. Check your connection and try again."],
] as const) {
  test(`shows the message for a ${status} reply`, async ({ page }) => {
    await fakeLogin(page, status);
    await logIn(page);
    await expect(page.getByRole("alert").filter({ hasText: message })).toBeVisible();
    await expect(page.getByRole("button", { name: "Log in" })).toBeEnabled();
    await expect(page).toHaveURL(/\/login$/);
  });
}

test("an unverified account can ask for a new link", async ({ page }) => {
  await fakeLogin(page, 403);
  const resends: unknown[] = [];
  await page.route("**/api/auth/resend", (route) => {
    resends.push(route.request().postDataJSON());
    return route.fulfill({ json: {} });
  });
  await logIn(page);

  await expect(page.getByRole("alert").filter({ hasText: "Verify your email before you log in." })).toBeVisible();
  await page.getByRole("button", { name: "Resend" }).click();
  await expect(page.getByText("If this email needs verification, we sent a new link.")).toBeVisible();
  expect(resends).toEqual([{ email: "person@example.com" }]);
});

test.beforeEach(async ({ page }) => {
  await page.route("**/api/auth/session", (route) => route.fulfill({ json: { expiresIn: 3600 } }));
});
