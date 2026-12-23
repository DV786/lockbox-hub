// The whole path with nothing faked: real routes, real cryptography and the database from .env.local.
import { createHash, randomBytes, randomInt, randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { loadEnvConfig } from "@next/env";
import { expect as baseExpect, test } from "@playwright/test";

loadEnvConfig(process.cwd());
// Real key derivation and a real database take longer than the default 5 seconds.
const expect = baseExpect.configure({ timeout: 20_000 });

const PASSWORD = "correct horse battery staple";
const SECRET = "bank-secret-password";

test("sign up, verify, log in, add a login, copy it and log out", async ({ page, context }) => {
  test.slow();
  const sql = neon(process.env.DATABASE_URL!);
  const email = `e2e-${randomUUID()}@example.com`;
  // An address of its own, so repeated runs do not use up the sign up limit of 5 an hour.
  await context.setExtraHTTPHeaders({ "x-forwarded-for": `10.${randomInt(256)}.${randomInt(256)}.${randomInt(256)}` });
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());

  try {
    await page.goto("/signup");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Master password", { exact: true }).fill(PASSWORD);
    await page.getByLabel("Confirm master password", { exact: true }).fill(PASSWORD);
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();

    // The test server sends no email, and only token hashes are stored, so the test makes its own link.
    const token = randomBytes(32).toString("base64url");
    await sql`insert into email_verification_tokens (user_id, token_hash, expires_at)
      select id, ${createHash("sha256").update(token).digest("hex")}, now() + interval '1 hour'
      from users where email = ${email}`;
    await page.goto(`/verify/${token}`);
    await expect(page.getByText("Your email is verified. Log in to continue.")).toBeVisible();

    await page.getByRole("link", { name: "Log in" }).click();
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Master password", { exact: true }).fill(PASSWORD);
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.getByText("No logins yet")).toBeVisible();

    await page.getByRole("link", { name: "Add login" }).click();
    await page.getByLabel("Name", { exact: true }).fill("Bank");
    await page.getByLabel("Website").fill("https://bank.example");
    await page.getByLabel("Username").fill("me@bank.example");
    await page.getByLabel("Password", { exact: true }).fill(SECRET);
    await page.getByRole("button", { name: "Save login" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Login saved." })).toBeVisible();

    await page.getByRole("link", { name: /Bank/ }).click();
    await page.getByRole("button", { name: "Copy password" }).click();
    await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
    expect(await clipboard()).toBe(SECRET);

    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL(/\/login/);
    // Logging out clears the copied password and ends the session on the server.
    expect(await clipboard()).toBe("");
    await page.goto("/vault");
    await expect(page).toHaveURL(/\/login/);

    const events = async () =>
      (await sql`select event_type from audit_logs a join users u on u.id = a.user_id
        where u.email = ${email} order by a.created_at`).map((row) => row.event_type);
    await expect.poll(events).toEqual(["login_success", "password_copied"]);
  } finally {
    // Items, sessions, tokens and events go with the user.
    await sql`delete from users where email = ${email}`;
  }
});
