import { addLogin, expect, test } from "./test-session";

// The detail view opens a login from what the list already fetched (docs/V2/PRD.md C2).
test("choosing a login asks for nothing, and a saved change shows", async ({ page, session }) => {
  await page.route("**/api/auth/session", (route) => route.fulfill({ json: { expiresIn: 3600 } }));
  await page.route("**/api/vault/items", (route) => route.fulfill({ status: 500, json: {} }));
  const key = await session.openVault(page);
  await addLogin(session, key, { name: "Bank", url: "", username: "old-name", password: "bank-secret" });
  await page.unroute("**/api/vault/items");
  await page.getByRole("button", { name: "Retry" }).click();

  const fetched: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "GET" && /\/api\/vault\/items\/[^/]+$/.test(request.url())) fetched.push(request.url());
  });

  await page.getByRole("listitem").getByRole("link", { name: "Bank" }).click();
  await expect(page.getByText("old-name", { exact: true })).toBeVisible();
  expect(fetched).toEqual([]);

  // Editing starts from what the server has.
  await page.getByRole("link", { name: "Edit" }).click();
  await expect(page.getByRole("textbox", { name: "Username" })).toHaveValue("old-name");
  expect(fetched).toHaveLength(1);

  await page.getByRole("textbox", { name: "Username" }).fill("new-name");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("new-name", { exact: true })).toBeVisible();
  await expect(page.getByText("old-name", { exact: true })).toHaveCount(0);
});
