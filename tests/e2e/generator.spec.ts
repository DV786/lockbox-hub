import type { Page } from "@playwright/test";
import { expect, test } from "./test-session";

const generated = (page: Page) => page.getByTestId("generated");
const password = (page: Page) => page.getByLabel("Password", { exact: true });
const clipboard = (page: Page) => page.evaluate(() => navigator.clipboard.readText());

test.beforeEach(async ({ page, context, session }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.route("**/api/auth/session", (route) => route.fulfill({ json: { expiresIn: 3600 } }));
  await page.clock.install();
  await session.openVault(page);
  await page.getByRole("link", { name: "Add login" }).click();
  await page.getByRole("button", { name: "Generate", exact: true }).click();
});

test("length and types shape the password", async ({ page }) => {
  await expect(generated(page)).toHaveText(/^.{20}$/);
  await expect(page.getByText("Very strong")).toBeVisible();
  const first = await generated(page).textContent();
  await page.getByRole("button", { name: "Regenerate" }).click();
  await expect(generated(page)).not.toHaveText(first!);

  await page.getByRole("spinbutton", { name: "Length" }).fill("64");
  await expect(generated(page)).toHaveText(/^.{64}$/);
  for (const name of ["Uppercase letters (A-Z)", "Lowercase letters (a-z)", "Symbols (!@#$...)"]) {
    await page.getByLabel(name).uncheck();
  }
  await expect(generated(page)).toHaveText(/^\d{64}$/);

  // The last one stays on.
  await page.getByLabel("Numbers (0-9)").click();
  await expect(page.getByLabel("Numbers (0-9)")).toBeChecked();
  await expect(page.getByText("Keep at least one option on.")).toBeVisible();

  await page.getByRole("slider", { name: "Length" }).fill("8");
  await expect(generated(page)).toHaveText(/^\d{8}$/);
  await expect(page.getByText("Weak", { exact: true })).toBeVisible();
});

test("the password can be used in the form", async ({ page }) => {
  if (process.env.SHOTS) {
    await page.screenshot({ path: `${process.env.SHOTS}/generator-wide.png`, fullPage: true });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.screenshot({ path: `${process.env.SHOTS}/generator-320.png`, fullPage: true });
  }
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  // The buttons stay inside the panel.
  const right = async (name: string) => {
    const box = (await page.getByRole("button", { name, exact: true }).boundingBox())!;
    return box.x + box.width;
  };
  expect(await right("Copy")).toBeLessThanOrEqual(await right("Use this password"));

  const value = (await generated(page).textContent())!;
  await page.getByRole("button", { name: "Use this password" }).click();
  await expect(password(page)).toHaveValue(value);
  await expect(password(page)).toBeFocused();
  await expect(password(page)).toHaveAttribute("type", "password");
  await expect(generated(page)).toHaveCount(0);
  await page.getByLabel("Name", { exact: true }).fill("Bank");
  await expect(page.getByRole("button", { name: "Save login" })).toBeEnabled();
});

test("a copy is cleared after 30 seconds", async ({ page }) => {
  const value = (await generated(page).textContent())!;
  await page.getByRole("button", { name: "Copy" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  await expect(page.getByText("It will be cleared from your clipboard in 30 seconds.")).toBeVisible();
  expect(await clipboard(page)).toBe(value);

  await page.clock.fastForward(31_000);
  await expect.poll(() => clipboard(page)).toBe("");
});

test("logging out clears a copy at once", async ({ page }) => {
  await page.route("**/api/auth/logout", (route) => route.fulfill({ json: {} }));
  await page.getByRole("button", { name: "Copy" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect(await clipboard(page)).toBe("");
});
