import type { Page } from "@playwright/test";
import { addLogin, expect, test } from "./test-session";

const password = (page: Page) => page.getByTestId("password");
const heading = (page: Page, name: string) => page.getByRole("heading", { level: 1, name });
const row = (page: Page, name: string) => page.getByRole("listitem").getByRole("link", { name });
const shot = async (page: Page, file: string) => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${file}.png` });
};

// Adds two logins and reloads the list without a page load, which would lose the key.
test.beforeEach(async ({ page, session }) => {
  await page.route("**/api/auth/session", (route) => route.fulfill({ json: { expiresIn: 3600 } }));
  await page.route("**/api/vault/items", (route) => route.fulfill({ status: 500, json: {} }));
  const key = await session.openVault(page);
  await addLogin(session, key, { name: "Bank", url: "https://bank.example", username: "me", password: "bank-secret" });
  await addLogin(session, key, { name: "Email", url: "", username: "", password: "email-secret" });
  await session.addItem(new Uint8Array(32), new Uint8Array(12));
  await page.unroute("**/api/vault/items");
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(3);
});

test("shows a login beside the list, with the password hidden until asked", async ({ page }) => {
  await expect(page.getByText("Select a login to see its details.")).toBeVisible();
  await row(page, "Bank").click();

  await expect(heading(page, "Bank")).toBeVisible();
  await expect(row(page, "Bank")).toHaveAttribute("aria-current", "page");
  const website = page.getByRole("link", { name: "https://bank.example", exact: true });
  await expect(website).toHaveAttribute("target", "_blank");
  await expect(website).toHaveAttribute("rel", "noopener noreferrer");
  await expect(page.getByText("me", { exact: true })).toBeVisible();
  await expect(password(page)).toHaveText("••••••••••••");
  await expect(page.locator("body")).not.toContainText("bank-secret");
  await expect(page.getByRole("link", { name: "Back to vault" })).toBeHidden();

  await page.getByRole("button", { name: "Show" }).click();
  await expect(password(page)).toHaveText("bank-secret");
  await shot(page, "item-wide");
  await page.getByRole("button", { name: "Hide" }).click();
  await expect(password(page)).toHaveText("••••••••••••");

  // A shown password does not follow to the next login. Empty fields have no row.
  await page.getByRole("button", { name: "Show" }).click();
  await row(page, "Email").click();
  await expect(heading(page, "Email")).toBeVisible();
  await expect(password(page)).toHaveText("••••••••••••");
  await expect(page.getByRole("heading", { name: "Username" })).toHaveCount(0);

  await row(page, "Could not open this item").click();
  await expect(heading(page, "Could not open this item")).toBeVisible();
});

test("a phone shows one thing at a time", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(page.getByText("Select a login to see its details.")).toBeHidden();
  await row(page, "Bank").click();

  await expect(heading(page, "Bank")).toBeVisible();
  // The list is not on screen, so it has no rows in the accessibility tree.
  await expect(row(page, "Email")).toBeHidden();
  await page.getByRole("button", { name: "Show" }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await shot(page, "item-320");

  await page.getByRole("link", { name: "Back to vault" }).click();
  await expect(row(page, "Email")).toBeVisible();
});

test("an id that is not yours says the page does not exist", async ({ page }) => {
  await page.route("**/api/vault/items/*", (route) => route.continue({ url: route.request().url().replace(/[^/]+$/, "00000000-0000-4000-8000-000000000000") }));
  await row(page, "Bank").click();
  // Opening from the list asks for nothing, so it is the edit form that loads here.
  await page.getByRole("link", { name: "Edit" }).click();
  await expect(heading(page, "The page you are looking for does not exist.")).toBeVisible();
});

test("a click on a row does not drop unsaved input without asking", async ({ page }) => {
  await page.getByRole("link", { name: "Add login" }).click();
  await page.getByLabel("Name", { exact: true }).fill("Half done");
  await row(page, "Bank").click();
  await page.getByRole("button", { name: "Keep editing" }).click();
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Half done");

  await row(page, "Bank").click();
  await page.getByRole("button", { name: "Discard" }).click();
  await expect(heading(page, "Bank")).toBeVisible();
});

test("edits a login and saves it encrypted", async ({ page }) => {
  await row(page, "Bank").click();
  await page.getByRole("link", { name: "Edit" }).click();

  await expect(heading(page, "Edit login")).toBeVisible();
  await expect(row(page, "Bank")).toHaveAttribute("aria-current", "page");
  const name = page.getByLabel("Name", { exact: true });
  await expect(name).toHaveValue("Bank");
  await expect(page.getByLabel("Website")).toHaveValue("https://bank.example");
  await expect(page.getByLabel("Username")).toHaveValue("me");
  const field = page.getByLabel("Password", { exact: true });
  await expect(field).toHaveValue("bank-secret");
  await expect(field).toHaveAttribute("type", "password");

  await name.fill("My bank");
  await field.fill("new-secret");
  const request = page.waitForRequest((r) => r.method() === "PUT");
  await page.getByRole("button", { name: "Save changes" }).click();
  const body = (await request).postData()!;
  for (const secret of ["My bank", "bank.example", "new-secret"]) expect(body).not.toContain(secret);

  await expect(heading(page, "My bank")).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "Login saved." })).toBeVisible();
  await expect(row(page, "My bank")).toBeVisible();
  await page.getByRole("button", { name: "Show" }).click();
  await expect(password(page)).toHaveText("new-secret");
});

test("asks on Cancel only when something differs", async ({ page }) => {
  const edit = page.getByRole("link", { name: "Edit" });
  const cancel = page.getByRole("button", { name: "Cancel" });
  const name = page.getByLabel("Name", { exact: true });
  await row(page, "Bank").click();

  await edit.click();
  await name.fill("Other");
  await name.fill("Bank");
  await cancel.click();
  await expect(heading(page, "Bank")).toBeVisible();

  await edit.click();
  await name.fill("Other");
  await cancel.click();
  await page.getByRole("button", { name: "Discard" }).click();
  await expect(heading(page, "Bank")).toBeVisible();
});

const confirm = (page: Page) => page.getByRole("dialog", { name: "Delete this login?" });
const remove = (page: Page) => page.getByRole("button", { name: "Delete", exact: true });

test("deletes a login only after confirming", async ({ page }) => {
  await row(page, "Bank").click();
  await remove(page).click();

  await expect(confirm(page)).toContainText("Bank will be deleted. This cannot be undone.");
  await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused();
  await shot(page, "delete-dialog");
  await page.keyboard.press("Escape");
  await expect(confirm(page)).toBeHidden();
  await remove(page).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(3);

  await remove(page).click();
  await confirm(page).getByRole("button", { name: "Delete" }).click();
  await expect(page).toHaveURL(/\/vault$/);
  await expect(page.getByRole("status").filter({ hasText: "Login deleted." })).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(2);
  await expect(row(page, "Bank")).toHaveCount(0);
});

test("a failed delete says so and keeps the login", async ({ page }) => {
  await row(page, "Bank").click();
  await expect(heading(page, "Bank")).toBeVisible();
  await page.route("**/api/vault/items/*", (route) =>
    route.request().method() === "DELETE" ? route.fulfill({ status: 500, json: {} }) : route.continue(),
  );
  await remove(page).click();
  await confirm(page).getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Something went wrong." })).toBeVisible();
  await expect(remove(page)).toBeEnabled();
  await expect(row(page, "Bank")).toBeVisible();
});

test("a damaged item can be deleted", async ({ page }) => {
  await row(page, "Could not open this item").click();
  await remove(page).click();
  await expect(confirm(page)).toContainText("This item will be deleted. This cannot be undone.");
  await confirm(page).getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(2);
  await expect(row(page, "Could not open this item")).toHaveCount(0);
});

test("records each time a password is shown, also in the edit form", async ({ page, session }) => {
  await row(page, "Bank").click();
  await expect(heading(page, "Bank")).toBeVisible();
  const id = page.url().split("/").pop();
  const viewed = (times: number) => Array(times).fill(`password_viewed ${id}`);
  expect(await session.events()).toEqual([]);

  // Hiding is not a view.
  await page.getByRole("button", { name: "Show" }).click();
  await page.getByRole("button", { name: "Hide" }).click();
  await expect.poll(session.events).toEqual(viewed(1));

  await page.getByRole("link", { name: "Edit" }).click();
  const toggle = page.getByRole("button", { name: "Show password" });
  await toggle.click();
  await toggle.click();
  await expect.poll(session.events).toEqual(viewed(2));
});
