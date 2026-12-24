import { expect, test } from "@playwright/test";

test("home page is served with the security headers and a matching nonce", async ({ request }) => {
  const res = await request.get("/");
  const h = res.headers();
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["referrer-policy"]).toBe("no-referrer");
  expect(h["strict-transport-security"]).toContain("max-age=");

  const csp = h["content-security-policy"];
  const nonce = /'nonce-([^']+)'/.exec(csp)?.[1];
  expect(nonce).toBeTruthy();
  expect(csp).toContain("frame-ancestors 'none'");

  // Next.js must put the same nonce on its own script tags.
  const html = await res.text();
  expect(html).toContain(`nonce="${nonce}"`);
});

test("each request gets a different nonce", async ({ request }) => {
  const get = async () =>
    /'nonce-([^']+)'/.exec((await request.get("/")).headers()["content-security-policy"])?.[1];
  expect(await get()).not.toBe(await get());
});

test("the page hydrates and the browser reports no CSP violations", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") problems.push(m.text());
  });
  page.on("pageerror", (e) => problems.push(e.message));
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (e) =>
      console.error(`CSP violation: ${e.violatedDirective} ${e.blockedURI}`),
    );
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Lockbox Hub" })).toBeVisible();
  // Give hydration a moment, then check that nothing was blocked.
  await page.waitForLoadState("networkidle");
  expect(problems).toEqual([]);
});

test("prefetch headers do not switch the security headers off", async ({ request }) => {
  const cases: Record<string, string>[] = [{ purpose: "prefetch" }, { "next-router-prefetch": "1" }];
  for (const headers of cases) {
    const h = (await request.get("/", { headers })).headers();
    expect(h["content-security-policy"]).toBeTruthy();
    expect(h["x-frame-options"]).toBe("DENY");
  }
});

test("the 404 page is styled and reports no CSP violations", async ({ page }) => {
  const violations: string[] = [];
  page.on("console", (m) => {
    if (m.text().startsWith("CSP violation")) violations.push(m.text());
  });
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (e) =>
      console.error(`CSP violation: ${e.violatedDirective} ${e.blockedURI}`),
    );
  });

  await page.goto("/does-not-exist");
  await page.waitForLoadState("networkidle");
  const heading = page.getByRole("heading", { name: "Page not found" });
  await expect(heading).toHaveCSS("font-size", "24px");
  await expect(page.getByRole("link", { name: "Go to home page" })).toHaveAttribute("href", "/");
  expect(violations).toEqual([]);
});

test("API-style paths and unknown routes also carry the headers", async ({ request }) => {
  const res = await request.get("/api/does-not-exist");
  expect(res.status()).toBe(404);
  expect(res.headers()["x-frame-options"]).toBe("DENY");
  expect(res.headers()["x-content-type-options"]).toBe("nosniff");
});
