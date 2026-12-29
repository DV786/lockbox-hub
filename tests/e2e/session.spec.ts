import type { Page } from "@playwright/test";
import { expect, test, type TestSession } from "./test-session";

// The API is faked and the browser clock is moved by hand. The session is real, so the vault page opens.
const BANNER = "You were logged out for your safety. Log in again.";

async function fakeSession(page: Page, session: TestSession, replies: { GET: () => number | null; POST: () => number | null }) {
  const calls = { GET: 0, POST: 0 };
  await page.route("**/api/auth/session", (route) => {
    const method = route.request().method() as "GET" | "POST";
    calls[method]++;
    const expiresIn = replies[method]();
    return route.fulfill(expiresIn === null ? { status: 401, json: {} } : { json: { expiresIn } });
  });
  await page.clock.install();
  await session.openVault(page);
  await expect.poll(() => calls.POST).toBe(1);
  return calls;
}

test("leaves with a notice when the server says the session ended", async ({ page, session }) => {
  await fakeSession(page, session, { POST: () => 3600, GET: () => null });
  await page.clock.fastForward("59:00");
  await expect(page).toHaveURL(/\/vault$/);
  await page.clock.fastForward("02:00");
  await expect(page).toHaveURL(/\/login\?expired=1$/);
  await expect(page.getByText(BANNER)).toBeVisible();
});

test("stays when another tab kept the session alive", async ({ page, session }) => {
  const calls = await fakeSession(page, session, { POST: () => 3600, GET: () => 3600 });
  await page.clock.fastForward("01:01:00");
  await expect.poll(() => calls.GET).toBeGreaterThan(0);
  await expect(page).toHaveURL(/\/vault$/);
});

test("tells the server about activity at most once a minute", async ({ page, session }) => {
  const calls = await fakeSession(page, session, { POST: () => 3600, GET: () => 3600 });
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  expect(calls.POST).toBe(1);
  await page.clock.fastForward("01:01");
  await page.keyboard.press("Tab");
  await expect.poll(() => calls.POST).toBe(2);
});

test("notices a session cut short elsewhere, well before its own deadline", async ({ page, session }) => {
  let ended = false;
  await fakeSession(page, session, { POST: () => 86400, GET: () => (ended ? null : 86400) });
  ended = true;
  await page.clock.fastForward("06:00");
  await expect(page).toHaveURL(/\/login\?expired=1$/);
});

test("leaves when another tab logs in or out", async ({ page, context, session }) => {
  await fakeSession(page, session, { POST: () => 3600, GET: () => 3600 });
  const other = await context.newPage();
  await other.goto("/signup");
  await other.evaluate(() => new BroadcastChannel("lockbox-session").postMessage("ended"));
  await expect(page).toHaveURL(/\/login\?expired=1$/);
});

test("leaves when the cookie now names another session", async ({ page, session }) => {
  let sessionId = "first";
  await page.route("**/api/auth/session", (route) => route.fulfill({ json: { expiresIn: 3600, sessionId } }));
  await page.clock.install();
  const first = page.waitForResponse("**/api/auth/session");
  await session.openVault(page);
  await first;
  sessionId = "second";
  await page.clock.fastForward("06:00");
  await expect(page).toHaveURL(/\/login\?expired=1$/);
});
