// An automated accessibility check of every screen (docs/V1/UI_DESIGN.md 8). Signed-in screens in both themes;
// signed-out pages are always dark.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { fakeLogin, logIn } from "./fake-login";
import { addLogin, expect, test } from "./test-session";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

async function check(page: Page, screen: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const found = violations.map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  expect.soft(found, screen).toEqual([]);
}

async function checkBoth(page: Page, screen: string) {
  await check(page, `${screen}, dark`);
  // The light tokens apply while any element asks for them (globals.css).
  await page.evaluate(() => {
    const marker = Object.assign(document.createElement("i"), { id: "light-marker", hidden: true });
    marker.dataset.theme = "light";
    document.body.append(marker);
  });
  await expect(page.locator("body"), "light theme applied").toHaveCSS("background-color", "rgb(238, 241, 243)");
  await check(page, `${screen}, light`);
  await page.evaluate(() => document.getElementById("light-marker")!.remove());
}

test("signed-out pages", async ({ page }) => {
  await page.route("**/api/auth/verify", (route) => route.fulfill({ status: 400, json: {} }));
  for (const path of ["/signup", "/login", "/reset", "/nothing-here", `/reset/${"a".repeat(43)}`]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await check(page, path);
  }
  await page.goto(`/verify/${"a".repeat(43)}`);
  await page.getByRole("button", { name: "Verify email" }).click();
  await expect(page.getByRole("button", { name: "Resend" })).toBeVisible();
  await check(page, "verify, dead link");

  await fakeLogin(page, 401);
  await logIn(page);
  await expect(page.getByText("Email or master password is incorrect.")).toBeVisible();
  await check(page, "log in, refused");
});

test("the reset form", async ({ page, session }) => {
  await page.goto(`/reset/${await session.addResetToken()}`);
  await expect(page.getByRole("button", { name: "Reset and delete my logins" })).toBeVisible();
  await check(page, "reset form");
});

test("the empty vault, the add form and the generator", async ({ page, session }) => {
  await session.openVault(page);
  await expect(page.getByText("No logins yet")).toBeVisible();
  await checkBoth(page, "empty vault");
  await page.getByRole("link", { name: "Add login" }).click();
  await page.getByRole("button", { name: "Generate" }).click();
  const name = page.getByLabel("Name", { exact: true });
  await name.focus();
  await name.blur();
  await checkBoth(page, "add form with generator and an error");
  await name.fill("Draft");
  await page.getByRole("link", { name: "Settings" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await checkBoth(page, "discard dialog");
});

test("a list, a login, its dialogs and the error state", async ({ page, context, session }) => {
  await session.logIn(context);
  const { vaultKey } = await fakeLogin(page);
  for (const name of ["Alpha", "Beta"]) {
    await addLogin(session, vaultKey, { name, website: "https://example.com", username: "me", password: "secret" });
  }
  await logIn(page);
  await expect(page.getByRole("link", { name: /Alpha/ })).toBeVisible();
  await checkBoth(page, "vault list");
  await page.getByRole("link", { name: /Alpha/ }).click();
  await expect(page.getByRole("button", { name: "Delete" })).toBeVisible();
  await checkBoth(page, "login detail");
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await checkBoth(page, "delete dialog");
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Edit" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /Edit/ })).toBeVisible();
  await checkBoth(page, "edit form");

  await page.route("**/api/vault/items/*", (route) => route.fulfill({ status: 500, json: {} }));
  await page.getByRole("link", { name: /Beta/ }).click();
  // Opening from the list asks for nothing, so it is the edit form that loads here.
  await page.getByRole("link", { name: "Edit" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Something went wrong" })).toBeAttached();
  await checkBoth(page, "login that cannot load");
});

test("settings, activity and the phone menu", async ({ page, context, session }) => {
  await session.logIn(context);
  await session.addEvent("login_success");
  await session.addEvent("login_failure");
  await page.goto("/activity");
  await expect(page.getByRole("heading", { level: 1, name: "Activity" })).toBeVisible();
  await expect(page.getByRole("cell", { name: "Logged in" })).toBeVisible();
  await checkBoth(page, "activity");

  await page.goto("/settings");
  await expect(page.getByRole("heading", { level: 1, name: "Settings" })).toBeVisible();
  await checkBoth(page, "settings");
  await page.getByRole("radio", { name: "1 hour" }).check();
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Settings saved." })).toBeVisible();
  await checkBoth(page, "toast");

  await page.setViewportSize({ width: 375, height: 700 });
  await page.getByRole("button", { name: /menu/i }).click();
  await checkBoth(page, "phone menu");
});
