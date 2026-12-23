import type { Page } from "@playwright/test";
import { expect, test } from "./test-session";

// The confirm API is faked until F3, so nothing is reset.
const PASSWORD = "a new master password for the test";
const DEAD = "This reset link is no longer valid. Request a new one.";

const password = (page: Page) => page.getByLabel("New master password", { exact: true });
const confirmation = (page: Page) => page.getByLabel("Confirm new master password", { exact: true });
const submit = (page: Page) => page.getByRole("button", { name: "Reset and delete my logins" });

async function fill(page: Page, confirm = PASSWORD) {
  await page.getByRole("checkbox").check();
  await password(page).fill(PASSWORD);
  await confirmation(page).fill(confirm);
}

test("a live link warns, sends no master password, and leads to log in with a notice", async ({ page, session }) => {
  let body = "";
  await page.route("**/api/auth/reset/confirm", async (route) => {
    body = route.request().postData() ?? "";
    await route.fulfill({ json: {} });
  });
  const token = await session.addResetToken();
  await page.goto(`/reset/${token}`);
  await expect(page.getByText("Resetting your master password will delete all your saved logins.")).toBeVisible();
  if (process.env.SHOTS) {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.screenshot({ path: `${process.env.SHOTS}/reset-form-320.png`, fullPage: true });
  }

  // The checkbox is required: without it nothing is sent.
  await password(page).fill(PASSWORD);
  await confirmation(page).fill(PASSWORD);
  await submit(page).click();
  expect(body).toBe("");

  await fill(page);
  await submit(page).click();
  await expect(page).toHaveURL(/\/login\?reset=1$/);
  await expect(page.getByText("Your master password was reset. Log in with your new one.")).toBeVisible();

  expect(body).not.toContain(PASSWORD);
  expect(Object.keys(JSON.parse(body)).sort()).toEqual(
    ["authKey", "kdfParams", "kdfSalt", "token", "wrappedVaultKey"],
  );
  expect(JSON.parse(body).token).toBe(token);
  // Opening the page did not use the link up.
  expect(await session.resetTokens()).toHaveLength(1);
});

test("mismatched passwords are not sent", async ({ page, session }) => {
  await page.goto(`/reset/${await session.addResetToken()}`);
  await fill(page, "something else");
  await submit(page).click();
  await expect(page.getByText("Passwords do not match.")).toBeVisible();
  await expect(confirmation(page)).toBeFocused();
});

test("a used, expired or unknown link says so and offers a new one", async ({ page, session }) => {
  const dead = [
    await session.addResetToken({ used: true }),
    await session.addResetToken({ minutes: -1 }),
    "a".repeat(43),
    "not-a-token",
  ];
  for (const token of dead) {
    await page.goto(`/reset/${token}`);
    await expect(page.getByText(DEAD)).toBeVisible();
    await expect(password(page)).toHaveCount(0);
  }
  await page.getByRole("link", { name: "Request a new link" }).click();
  await expect(page).toHaveURL(/\/reset$/);
});

test("a link that dies while the form is open, and other failures, are reported", async ({ page, session }) => {
  let status = 500;
  await page.route("**/api/auth/reset/confirm", (route) =>
    route.fulfill({ status, json: { error: status === 400 ? "invalid_token" : "server_error" } }),
  );
  await page.goto(`/reset/${await session.addResetToken()}`);
  await fill(page);
  await submit(page).click();
  await expect(page.getByRole("alert").filter({ hasText: "Something went wrong." })).toBeVisible();

  status = 429;
  await submit(page).click();
  await expect(page.getByRole("alert").filter({ hasText: "Too many attempts." })).toBeVisible();

  status = 400;
  await session.killResetTokens();
  await submit(page).click();
  await expect(page.getByText(DEAD)).toBeVisible();
});
