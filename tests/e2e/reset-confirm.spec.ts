import { randomUUID } from "node:crypto";
import { expect, test } from "./test-session";

// Nothing is faked: real key derivation, real API, real database.
const PASSWORD = "a new master password for the test";

test.beforeEach(async ({ page }) => {
  // Each test counts as its own visitor, so runs do not use up each other's limit.
  await page.setExtraHTTPHeaders({ "x-forwarded-for": randomUUID() });
});

test("resets the password, empties the vault and ends sessions", async ({ page, context, session }) => {
  await session.addItem(new Uint8Array(32), new Uint8Array(12));
  const token = await session.addResetToken();

  await page.goto(`/reset/${token}`);
  await page.getByRole("checkbox").check();
  await page.getByLabel("New master password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Confirm new master password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Reset and delete my logins" }).click();

  await expect(page).toHaveURL(/\/login\?reset=1$/);
  expect(await session.exists()).toBe(false);
  expect(await session.itemCount()).toBe(0);

  // The link is used up.
  await page.goto(`/reset/${token}`);
  await expect(page.getByText("This reset link is no longer valid.")).toBeVisible();

  // The new master password opens the new, empty vault.
  await context.clearCookies();
  await page.goto("/login");
  await page.getByLabel("Email").fill(session.email);
  await page.getByLabel("Master password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("heading", { name: "No logins yet" })).toBeVisible();
});

test("a used or expired link changes nothing", async ({ page, session }) => {
  await session.addItem(new Uint8Array(32), new Uint8Array(12));
  const bytes = (length: number) => Buffer.alloc(length, 1).toString("base64");
  const keys = {
    kdfSalt: bytes(16),
    kdfParams: { memoryKiB: 65536, iterations: 3, parallelism: 1 },
    authKey: bytes(32),
    wrappedVaultKey: bytes(60),
  };

  for (const token of [await session.addResetToken({ used: true }), await session.addResetToken({ minutes: -1 })]) {
    const response = await page.request.post("/api/auth/reset/confirm", {
      headers: { "x-forwarded-for": randomUUID() },
      data: { token, ...keys },
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ error: "invalid_token" });
  }
  expect(await session.exists()).toBe(true);
  expect(await session.itemCount()).toBe(1);
});

test("one link used twice at once resets only once", async ({ page, session }) => {
  const bytes = (length: number) => Buffer.alloc(length, 1).toString("base64");
  const data = {
    token: await session.addResetToken(),
    kdfSalt: bytes(16),
    kdfParams: { memoryKiB: 65536, iterations: 3, parallelism: 1 },
    authKey: bytes(32),
    wrappedVaultKey: bytes(60),
  };
  const post = () =>
    page.request.post("/api/auth/reset/confirm", { headers: { "x-forwarded-for": randomUUID() }, data });
  const statuses = (await Promise.all([post(), post()])).map((response) => response.status());
  expect(statuses.sort()).toEqual([200, 400]);
});
