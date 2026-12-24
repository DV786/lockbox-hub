// Keyboard only: the focus is never dropped to the top of the page (docs/V1/UI_DESIGN.md 7 and 8).
import type { Locator, Page } from "@playwright/test";
import { fakeLogin, logIn } from "./fake-login";
import { addLogin, expect, test } from "./test-session";

const press = async (page: Page, target: Locator, key = "Enter") => {
  await target.focus();
  await page.keyboard.press(key);
};
const heading = (page: Page, name: string) => page.getByRole("heading", { level: 1, name, exact: true });

test("on a phone the focus follows each page change", async ({ page, context, session }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await session.logIn(context);
  const { vaultKey } = await fakeLogin(page);
  await addLogin(session, vaultKey, { name: "Alpha", website: "", username: "me", password: "secret" });
  await logIn(page);
  await expect(heading(page, "Vault")).toBeFocused();

  await press(page, page.getByRole("link", { name: /Alpha/ }));
  await expect(heading(page, "Alpha")).toBeFocused();

  // Closing a message gives the focus back to where it came from.
  const copy = page.getByRole("button", { name: /Copy username|Copied/ });
  await press(page, copy);
  await copy.focus();
  await page.getByRole("button", { name: "Close" }).focus();
  await page.keyboard.press("Enter");
  await expect(copy).toBeFocused();

  await press(page, page.getByRole("link", { name: "Edit" }));
  await expect(heading(page, "Edit login")).toBeFocused();
  await page.getByLabel("Name", { exact: true }).fill("Beta");
  await page.keyboard.press("Enter");
  await expect(heading(page, "Beta")).toBeFocused();

  await press(page, page.getByRole("button", { name: "Delete" }));
  await press(page, page.getByRole("dialog").getByRole("button", { name: "Delete" }));
  await expect(heading(page, "Vault")).toBeFocused();
});

test("saving keeps the focus on the button", async ({ page, context, session }) => {
  await page.route("**/api/auth/session", (route) => route.fulfill({ json: { expiresIn: 3600 } }));
  await session.logIn(context);
  await page.goto("/settings");

  const theme = page.getByRole("button", { name: /Switch to/ });
  await expect(theme).toBeEnabled();
  await press(page, theme, "Space");
  await expect.poll(session.theme).toBe("light");
  await expect(theme).toBeFocused();

  const save = page.getByRole("button", { name: "Save settings" });
  await page.getByRole("radio", { name: "1 hour" }).check();
  await press(page, save);
  await expect(page.getByRole("status").filter({ hasText: "Settings saved." })).toBeVisible();
  await expect(save).toBeDisabled();
  await expect(save).toBeFocused();

  // A message that times out while the focus is in it gives the focus back too.
  const close = page.getByRole("button", { name: "Close" });
  await close.focus();
  await expect(close).toHaveCount(0, { timeout: 10_000 });
  await expect(save).toBeFocused();
});
