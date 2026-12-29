// Every screen: Tab alone reaches each control, and the focused control has a visible ring
// (docs/V1/UI_DESIGN.md 8). keyboard.spec.ts covers where the focus goes after an action.
import type { Page } from "@playwright/test";
import { fakeLogin, logIn } from "./fake-login";
import { addLogin, expect, test } from "./test-session";

async function tabThrough(page: Page, screen: string) {
  // Mark what a keyboard user should be able to reach. An open dialog holds the focus.
  const expected = await page.evaluate(() => {
    const root = document.querySelector("dialog[open], [role=dialog], [role=alertdialog]") ?? document.body;
    const radios = new Set<string>();
    let count = 0;
    document.querySelectorAll("[data-tab]").forEach((el) => el.removeAttribute("data-tab"));
    for (const el of root.querySelectorAll<HTMLElement>("a[href], button, input, select, textarea, [tabindex]")) {
      if (el.tabIndex < 0 || el.matches(":disabled, [type=hidden]") || el.closest("[inert]")) continue;
      if (!el.checkVisibility({ visibilityProperty: true })) continue;
      // A radio group is one Tab stop: the chosen radio, or the first.
      if (el instanceof HTMLInputElement && el.type === "radio") {
        const chosen = root.querySelector(`input[name="${el.name}"]:checked`);
        if (radios.has(el.name) || (chosen && chosen !== el)) continue;
        radios.add(el.name);
      }
      el.dataset.tab = String(count++);
    }
    (document.activeElement as HTMLElement | null)?.blur();
    return count;
  });
  expect(expected, `${screen}: has controls`).toBeGreaterThan(0);

  const reached = new Set<string>();
  const noRing = new Set<string>();
  for (let i = 0; i < expected * 2 + 5 && reached.size < expected; i++) {
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      if (el.dataset.tab === undefined) return null;
      const ring = (node: Element) => {
        const style = getComputedStyle(node);
        return style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2;
      };
      const label = `${el.tagName.toLowerCase()} ${el.getAttribute("aria-label") ?? el.textContent?.trim() ?? ""}`;
      return { id: el.dataset.tab, label, ringed: ring(el) };
    });
    if (!focused) continue;
    reached.add(focused.id);
    if (!focused.ringed) noRing.add(focused.label);
  }

  const missed = await page.evaluate(
    (seen) =>
      [...document.querySelectorAll<HTMLElement>("[data-tab]")]
        .filter((el) => !seen.includes(el.dataset.tab!))
        .map((el) => el.outerHTML.slice(0, 120)),
    [...reached],
  );
  expect.soft(missed, `${screen}: not reached by Tab`).toEqual([]);
  expect.soft([...noRing], `${screen}: no focus ring`).toEqual([]);
}

const heading = (page: Page) => expect(page.getByRole("heading", { level: 1 })).toBeVisible();

test("signed-out pages work by Tab", async ({ page }) => {
  await page.route("**/api/auth/verify", (route) => route.fulfill({ status: 400, json: {} }));
  for (const path of ["/signup", "/login", "/reset", "/nothing-here", `/reset/${"a".repeat(43)}`]) {
    await page.goto(path);
    await heading(page);
    await page.waitForLoadState("networkidle");
    await tabThrough(page, path);
  }
  await page.goto(`/verify/${"a".repeat(43)}`);
  await page.getByRole("button", { name: "Verify email" }).click();
  await expect(page.getByRole("button", { name: "Resend" })).toBeVisible();
  await tabThrough(page, "verify, dead link");
});

test("the reset form works by Tab", async ({ page, session }) => {
  await page.goto(`/reset/${await session.addResetToken()}`);
  await expect(page.getByRole("button", { name: "Reset and delete my logins" })).toBeVisible();
  await tabThrough(page, "reset form");
});

test("the vault screens and dialogs work by Tab", async ({ page, context, session }) => {
  await session.logIn(context);
  const { vaultKey } = await fakeLogin(page);
  await addLogin(session, vaultKey, {
    name: "Alpha",
    website: "https://example.com",
    username: "me",
    password: "secret",
  });
  await logIn(page);
  await expect(page.getByRole("link", { name: /Alpha/ })).toBeVisible();
  await tabThrough(page, "vault list");

  await page.getByRole("link", { name: /Alpha/ }).click();
  await expect(page.getByRole("button", { name: "Delete" })).toBeVisible();
  await tabThrough(page, "login detail");

  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await tabThrough(page, "delete dialog");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();

  await page.getByRole("link", { name: "Edit" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /Edit/ })).toBeVisible();
  await page.getByRole("button", { name: "Generate" }).click();
  await tabThrough(page, "edit form with generator");

  await page.getByLabel("Name", { exact: true }).fill("Draft");
  await page.getByRole("link", { name: "Settings" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await tabThrough(page, "discard dialog");
});

test("activity, settings and the phone menu work by Tab", async ({ page, context, session }) => {
  await session.logIn(context);
  await session.addEvent("login_success");
  await page.goto("/activity");
  await expect(page.getByRole("cell", { name: "Logged in" })).toBeVisible();
  await tabThrough(page, "activity");

  await page.goto("/settings");
  await heading(page);
  await page.getByRole("radio", { name: "1 hour" }).check();
  await tabThrough(page, "settings");
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Settings saved." })).toBeVisible();
  await tabThrough(page, "settings with a message");

  await page.setViewportSize({ width: 375, height: 700 });
  await page.getByRole("button", { name: /menu/i }).click();
  await tabThrough(page, "phone menu");
});
