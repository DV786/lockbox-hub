// What a screen reader is told: headings, field errors and messages (docs/V1/UI_DESIGN.md 8).
import { fakeLogin, logIn } from "./fake-login";
import { addLogin, expect, test } from "./test-session";

test("errors are tied to their field, and headings stay in order", async ({ page, context, session }) => {
  await session.logIn(context);
  await fakeLogin(page);
  await logIn(page);
  await page.getByRole("link", { name: "Add login" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Add login" })).toBeVisible();
  // With the form open, the empty list's title is plain text, so no h2 comes before the h1.
  await expect(page.getByText("No logins yet")).toBeVisible();
  await expect(page.getByRole("heading")).toHaveText(["Add login"]);

  const name = page.getByLabel("Name", { exact: true });
  await name.focus();
  await name.blur();
  await expect(name).toHaveAccessibleDescription("Enter a name for this login.");
  await expect(name).toHaveAttribute("aria-invalid", "true");

  await page.getByRole("button", { name: "Generate" }).click();
  for (const type of [/Uppercase/, /Lowercase/, /Numbers/]) await page.getByRole("checkbox", { name: type }).uncheck();
  const last = page.getByRole("checkbox", { name: /Symbols/ });
  await last.click();
  await expect(last).toBeChecked();
  await expect(last).toHaveAccessibleDescription("Keep at least one option on.");
});

test("a login that cannot load still has a heading", async ({ page, context, session }) => {
  await session.logIn(context);
  const { vaultKey } = await fakeLogin(page);
  await addLogin(session, vaultKey, { name: "Alpha", website: "", username: "", password: "secret" });
  await logIn(page);
  await page.route("**/api/vault/items/*", (route) => route.fulfill({ status: 500, json: {} }));
  await page.getByRole("link", { name: /Alpha/ }).click();
  // Opening from the list asks for nothing, so it is the edit form that loads here.
  await page.getByRole("link", { name: "Edit" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Something went wrong." })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Something went wrong");
});
