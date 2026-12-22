import type { Page } from "@playwright/test";
import { expect, test } from "./test-session";

const dialog = (page: Page) => page.getByRole("dialog", { name: "Discard changes?" });
const save = (page: Page) => page.getByRole("button", { name: "Save login" });
const name = (page: Page) => page.getByLabel("Name", { exact: true });
const password = (page: Page) => page.getByLabel("Password", { exact: true });
const shot = async (page: Page, file: string) => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${file}.png` });
};

async function openForm(page: Page) {
  await page.getByRole("link", { name: "Add login" }).click();
  await expect(page.getByRole("heading", { name: "Add login" })).toBeVisible();
}

test.beforeEach(async ({ page, session }) => {
  await page.route("**/api/auth/session", (route) => route.fulfill({ json: { expiresIn: 3600 } }));
  await session.openVault(page);
  await openForm(page);
});

test("saves an encrypted login and lists it", async ({ page }) => {
  await name(page).fill("Bank");
  await page.getByLabel("Website").fill("https://bank.example");
  await page.getByLabel("Username").fill("person-at-bank");
  await password(page).fill("very-secret-password");
  const request = page.waitForRequest((r) => r.url().endsWith("/api/vault/items") && r.method() === "POST");
  await save(page).click();

  const body = (await request).postData()!;
  expect(Object.keys(JSON.parse(body))).toEqual(["encryptedPayload", "iv"]);
  for (const secret of ["Bank", "bank.example", "person-at-bank", "very-secret"]) expect(body).not.toContain(secret);
  await expect(page).toHaveURL(/\/vault$/);
  await expect(page.getByRole("status").filter({ hasText: "Login saved." })).toBeVisible();
  await expect(page.getByRole("listitem")).toContainText("bank.example");
  await shot(page, "saved");
});

test("says what is missing or wrong, and keeps Save off until it is fixed", async ({ page }) => {
  await expect(save(page)).toBeDisabled();
  await name(page).focus();
  await page.getByLabel("Website").fill("bank.example");
  await password(page).focus();
  await name(page).focus();
  await expect(page.getByText("Enter a name for this login.")).toBeVisible();
  await expect(page.getByText("Enter a full web address, like https://example.com.")).toBeVisible();
  await expect(page.getByText("Enter a password or generate one.")).toBeVisible();
  await shot(page, "errors");

  await name(page).fill("Bank");
  await password(page).fill("x");
  await expect(save(page)).toBeDisabled();
  await page.getByLabel("Website").fill("");
  await expect(save(page)).toBeEnabled();
});

test("a failed save says so and keeps the form", async ({ page }) => {
  await page.route("**/api/vault/items", (route) => route.fulfill({ status: 500, json: {} }));
  await name(page).fill("Bank");
  await password(page).fill("x");
  await save(page).click();
  await expect(page.getByRole("alert").filter({ hasText: "Something went wrong." })).toBeVisible();
  await expect(name(page)).toHaveValue("Bank");
  await expect(save(page)).toBeEnabled();
});

test("leaving an untouched form does not ask", async ({ page }) => {
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page).toHaveURL(/\/vault$/);
});

test("asks before unsaved changes are dropped", async ({ page }) => {
  await name(page).fill("Bank");
  // The browser's own warning for reload and close.
  const held = () =>
    page.evaluate(() => !window.dispatchEvent(new Event("beforeunload", { cancelable: true })));
  expect(await held()).toBe(true);

  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("button", { name: "Keep editing" })).toBeFocused();
  await shot(page, "dialog");
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toBeHidden();
  await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused();

  await page.getByRole("link", { name: "Lockbox Hub" }).click();
  await page.getByRole("button", { name: "Keep editing" }).click();
  await expect(name(page)).toHaveValue("Bank");

  await page.getByRole("link", { name: "Lockbox Hub" }).click();
  await page.getByRole("button", { name: "Discard" }).click();
  await expect(page).toHaveURL(/\/vault$/);

  await openForm(page);
  await name(page).fill("Again");
  await page.route("**/api/auth/logout", (route) => route.fulfill({ json: {} }));
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(dialog(page)).toBeVisible();
  await page.getByRole("button", { name: "Discard" }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test("a session timeout is not held back by unsaved changes", async ({ page }) => {
  await name(page).fill("Bank");
  let prompts = 0;
  page.on("dialog", (d) => {
    prompts++;
    void d.dismiss();
  });
  await page.route("**/api/vault/items", (route) => route.fulfill({ status: 401, json: {} }));
  await password(page).fill("x");
  await save(page).click();
  await expect(page).toHaveURL(/\/login\?expired=1$/);
  expect(prompts).toBe(0);
});
