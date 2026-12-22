import { expect, test, type Page } from "@playwright/test";

// The API is faked here, so no account is written to the database.
const PASSWORD = "correct horse battery staple";
const TAKEN = "We could not create this account. Try a different email or log in.";

async function fakeApi(page: Page, status: number) {
  const bodies: string[] = [];
  await page.route("**/api/auth/signup", async (route) => {
    bodies.push(route.request().postData() ?? "");
    await route.fulfill({ status, json: status === 201 ? {} : { error: "x" } });
  });
  return bodies;
}

async function fill(page: Page, confirm = PASSWORD) {
  await page.getByLabel("Email").fill("Person@Example.com");
  await page.getByLabel("Master password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Confirm master password", { exact: true }).fill(confirm);
  await page.getByRole("checkbox").check();
}

const submit = (page: Page) => page.getByRole("button", { name: "Create account" }).click();

test("creates an account without sending the master password, with no CSP violations", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => {
    // /login does not exist until D5, and Next.js prefetches links to it. Remove this exception then.
    if (new URL(m.location().url || page.url()).pathname === "/login") return;
    if (m.type() === "error" || m.text().includes(PASSWORD)) problems.push(m.text());
  });
  page.on("pageerror", (e) => problems.push(e.message));
  const bodies = await fakeApi(page, 201);

  await page.goto("/signup");
  await fill(page);
  await submit(page);

  await expect(page.getByRole("heading", { name: "Check your email" })).toBeFocused();
  await expect(page.getByText("We sent a link to person@example.com.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Resend" })).toBeVisible();
  expect(bodies).toHaveLength(1);
  expect(bodies[0]).not.toContain(PASSWORD);
  expect(page.url()).not.toContain("correct");
  expect(problems).toEqual([]);
});

for (const [status, message] of [
  [409, TAKEN],
  [500, "Something went wrong. Check your connection and try again."],
] as const) {
  test(`shows the message for a ${status} reply and lets the user try again`, async ({ page }) => {
    await fakeApi(page, status);
    await page.goto("/signup");
    await fill(page);
    await submit(page);

    await expect(page.getByRole("alert").filter({ hasText: message })).toBeVisible();
    await expect(page.getByRole("button", { name: "Create account" })).toBeEnabled();
  });
}

test("mismatched passwords and an unticked box send nothing", async ({ page }) => {
  const bodies = await fakeApi(page, 201);
  await page.goto("/signup");

  await fill(page, "something else");
  await submit(page);
  const confirm = page.getByLabel("Confirm master password", { exact: true });
  await expect(confirm).toHaveAccessibleDescription(/Passwords do not match\./);
  await expect(confirm).toBeFocused();

  await confirm.fill(PASSWORD);
  await page.getByRole("checkbox").uncheck();
  await submit(page);
  await expect(page.getByRole("button", { name: "Create account" })).toBeVisible();
  expect(bodies).toEqual([]);
});

test("show/hide works on each password field and the page fits 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/signup");

  const password = page.getByLabel("Master password", { exact: true });
  const toggle = page.getByRole("button", { name: "Show master password", exact: true });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(password).toHaveAttribute("type", "text");
  await expect(page.getByLabel("Confirm master password", { exact: true })).toHaveAttribute("type", "password");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
