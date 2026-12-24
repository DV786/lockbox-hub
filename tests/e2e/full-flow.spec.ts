// The whole path with nothing faked: real routes, real cryptography and the database from .env.local.
import { createHash, randomBytes, randomInt, randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { loadEnvConfig } from "@next/env";
import { expect as baseExpect, test, type Page } from "@playwright/test";

loadEnvConfig(process.cwd());
// Real key derivation and a real database take longer than the default 5 seconds.
const expect = baseExpect.configure({ timeout: 20_000 });

const PASSWORD = "correct horse battery staple";
const SECRET = "bank-secret-password";

async function signUp(page: Page, email: string) {
  await page.goto("/signup");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Master password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Confirm master password", { exact: true }).fill(PASSWORD);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();
}

// An address of its own, so repeated runs do not use up the limits for each IP address.
const ownAddress = () => ({ "x-forwarded-for": `10.${randomInt(256)}.${randomInt(256)}.${randomInt(256)}` });

test("sign up, verify, log in, add a login, copy it and log out", async ({ page, context }) => {
  test.slow();
  const sql = neon(process.env.DATABASE_URL!);
  const email = `e2e-${randomUUID()}@example.com`;
  await context.setExtraHTTPHeaders(ownAddress());
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());

  try {
    await signUp(page, email);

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

test("a wrong password and an unknown email get the same answer", async ({ page, context }) => {
  test.slow();
  const sql = neon(process.env.DATABASE_URL!);
  const email = `e2e-${randomUUID()}@example.com`;
  await context.setExtraHTTPHeaders(ownAddress());

  // What the page shows and what the server sends back, for one try.
  const tryLogIn = async (address: string) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill(address);
    await page.getByLabel("Master password", { exact: true }).fill(`not ${PASSWORD}`);
    const reply = page.waitForResponse("**/api/auth/login");
    await page.getByRole("button", { name: "Log in" }).click();
    const response = await reply;
    await expect(page.getByRole("alert").filter({ hasText: "Email or master password is incorrect." })).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
    expect(await context.cookies()).toEqual([]);
    return { status: response.status(), body: await response.json() };
  };

  try {
    await signUp(page, email);
    const refused = { status: 401, body: { error: "invalid_credentials" } };
    // Unverified first: a wrong password must not reveal that the account is waiting for verification.
    expect(await tryLogIn(email)).toEqual(refused);
    await sql`update users set email_verified_at = now() where email = ${email}`;
    expect(await tryLogIn(email)).toEqual(refused);
    expect(await tryLogIn(`e2e-${randomUUID()}@example.com`)).toEqual(refused);

    const sessions = await sql`select 1 from sessions s join users u on u.id = s.user_id where u.email = ${email}`;
    expect(sessions).toHaveLength(0);
  } finally {
    await sql`delete from users where email = ${email}`;
  }
});

test("a reset wipes the vault and ends every session", async ({ page, context, browser }) => {
  test.slow();
  const sql = neon(process.env.DATABASE_URL!);
  const email = `e2e-${randomUUID()}@example.com`;
  const newPassword = `new ${PASSWORD}`;
  await context.setExtraHTTPHeaders(ownAddress());

  const logIn = async (password: string) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Master password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Log in" }).click();
  };
  const count = async (table: "vault_items" | "sessions" | "password_reset_tokens") => {
    const [row] = await sql.query(
      `select count(*)::int as n from ${table} t join users u on u.id = t.user_id where u.email = $1`,
      [email],
    );
    return row.n;
  };
  // Where the reset happens: another browser, as after forgetting the password.
  const other = await browser.newContext({ extraHTTPHeaders: ownAddress() });

  try {
    await signUp(page, email);
    await sql`update users set email_verified_at = now() where email = ${email}`;
    await logIn(PASSWORD);
    await page.getByRole("link", { name: "Add login" }).click();
    await page.getByLabel("Name", { exact: true }).fill("Bank");
    await page.getByLabel("Password", { exact: true }).fill(SECRET);
    await page.getByRole("button", { name: "Save login" }).click();
    await expect(page.getByRole("link", { name: /Bank/ })).toBeVisible();
    expect(await count("vault_items")).toBe(1);

    const reset = await other.newPage();
    await reset.goto("/reset");
    await reset.getByLabel("Email").fill(email);
    await reset.getByRole("button", { name: "Send reset link" }).click();
    await expect(reset.getByText("If this email has an account, we sent a reset link.")).toBeVisible();
    // The app saves its own link after replying. Wait for it, as saving it removes other unused ones.
    await expect.poll(() => count("password_reset_tokens")).toBe(1);
    const token = randomBytes(32).toString("base64url");
    await sql`insert into password_reset_tokens (user_id, token_hash, expires_at)
      select id, ${createHash("sha256").update(token).digest("hex")}, now() + interval '30 minutes'
      from users where email = ${email}`;

    await reset.goto(`/reset/${token}`);
    await expect(reset.getByText("Resetting your master password will delete all your saved logins.")).toBeVisible();
    await reset.getByRole("checkbox").check();
    await reset.getByLabel("New master password", { exact: true }).fill(newPassword);
    await reset.getByLabel("Confirm new master password", { exact: true }).fill(newPassword);
    await reset.getByRole("button", { name: "Reset and delete my logins" }).click();
    await expect(reset.getByText("Your master password was reset. Log in with your new one.")).toBeVisible();
    expect(await count("vault_items")).toBe(0);
    expect(await count("sessions")).toBe(0);
    // The link works once.
    await reset.goto(`/reset/${token}`);
    await expect(reset.getByText("This reset link is no longer valid. Request a new one.")).toBeVisible();

    // The browser that was logged in finds out at its next request.
    await page.getByRole("link", { name: /Bank/ }).click();
    await expect(page.getByText("You were logged out for your safety. Log in again.")).toBeVisible();

    await logIn(PASSWORD);
    await expect(page.getByText("Email or master password is incorrect.")).toBeVisible();
    await logIn(newPassword);
    await expect(page.getByText("No logins yet")).toBeVisible();
  } finally {
    await other.close();
    await sql`delete from users where email = ${email}`;
  }
});

test("a session that times out logs the user out", async ({ page, context }) => {
  test.slow();
  const sql = neon(process.env.DATABASE_URL!);
  const email = `e2e-${randomUUID()}@example.com`;
  await context.setExtraHTTPHeaders(ownAddress());
  // The browser's clock can be moved by hand. Server and database keep real time.
  await page.clock.install();
  const minutesLeft = async () => {
    const [row] = await sql`select extract(epoch from s.expires_at - now()) / 60 as minutes
      from sessions s join users u on u.id = s.user_id where u.email = ${email}`;
    return Number(row.minutes);
  };

  try {
    await signUp(page, email);
    await sql`update users set email_verified_at = now() where email = ${email}`;
    await page.goto("/login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Master password", { exact: true }).fill(PASSWORD);
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.getByText("No logins yet")).toBeVisible();

    await page.getByRole("link", { name: "Settings" }).click();
    await page.getByRole("radio", { name: "1 hour" }).check();
    await page.getByRole("button", { name: "Save settings" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Settings saved." })).toBeVisible();
    expect(await minutesLeft()).toBeGreaterThan(55);
    expect(await minutesLeft()).toBeLessThan(60.1);

    await page.getByRole("link", { name: "Lockbox Hub" }).click();
    await page.getByRole("link", { name: "Add login" }).click();
    await page.getByLabel("Name", { exact: true }).fill("Bank");
    await page.getByLabel("Password", { exact: true }).fill(SECRET);
    await page.getByRole("button", { name: "Save login" }).click();
    await page.getByRole("link", { name: /Bank/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Bank" })).toBeVisible();

    // The hour passes: on the server by moving the session's end, in the browser by moving its clock. Nothing
    // is clicked, so the open page has to find out by itself.
    await sql`update sessions s set expires_at = now() - interval '1 second' from users u
      where u.id = s.user_id and u.email = ${email}`;
    await page.clock.fastForward("01:01:00");

    await expect(page).toHaveURL(/\/login\?expired=1$/);
    await expect(page.getByText("You were logged out for your safety. Log in again.")).toBeVisible();
    await expect(page.getByText("Bank")).toHaveCount(0);
    expect(await context.cookies()).toEqual([]);
    expect((await context.request.get("/api/vault/items")).status()).toBe(401);
    await page.goto("/vault");
    await expect(page).toHaveURL(/\/login/);
  } finally {
    await sql`delete from users where email = ${email}`;
  }
});
