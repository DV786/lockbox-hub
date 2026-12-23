import { expect, test } from "./test-session";

const heading = "Vault";

test("without a session cookie the vault redirects to log in", async ({ page, request }) => {
  const response = await request.get("/vault", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers()["location"]).toContain("/login");
  expect(response.headers()["x-frame-options"]).toBe("DENY");

  await page.goto("/vault");
  await expect(page).toHaveURL(/\/login$/);
});

test("a made up cookie does not open the vault", async ({ page, context }) => {
  await context.addCookies([{ name: "session", value: "made-up", domain: "localhost", path: "/" }]);
  await page.goto("/vault");
  await expect(page).toHaveURL(/\/login\?expired=1$/);
  await expect(page.getByRole("heading", { name: heading })).toHaveCount(0);
});

test("a live session opens the vault until it expires", async ({ page, session }) => {
  // The page reports activity and loads the list when it opens. Wait for both replies: if either were still on its
  // way when the session expires, the page would log itself out and drop the cookie before the next visit.
  const reported = page.waitForResponse("**/api/auth/session");
  const listed = page.waitForResponse("**/api/vault/items");
  await session.openVault(page);
  await Promise.all([reported, listed]);

  await session.expire();
  await page.goto("/vault");
  await expect(page).toHaveURL(/\/login\?expired=1$/);
});

// The signed-in layout checks the session before anything is sent, so this is a real redirect. Nothing of the vault
// may be in it, or the list would start first and say "log in again to open your vault" instead.
test("an expired session is sent away without the vault being rendered", async ({ page, context, session }) => {
  await session.logIn(context);
  await session.expire();
  const [cookie] = await context.cookies();
  for (const path of ["/vault", "/vault/new"]) {
    // Set as a header because the request client does not send Secure cookies over http.
    const response = await page.request.get(path, { headers: { cookie: `session=${cookie.value}` }, maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers()["location"]).toContain("/login?expired=1");
    expect(await response.text()).not.toContain("Loading your logins");
  }
  await page.goto("/vault");
  await expect(page).toHaveURL(/\/login\?expired=1$/);
});
