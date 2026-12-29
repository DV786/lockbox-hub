// No plain-text secret may reach the database, the server's log or even the server (docs/V1/PRD.md: zero knowledge).
// This test starts its own production server, so that it can read everything the server prints.
import { spawn } from "node:child_process";
import { createHash, randomBytes, randomInt, randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { loadEnvConfig } from "@next/env";
import { expect as baseExpect, test } from "@playwright/test";

loadEnvConfig(process.cwd());
const expect = baseExpect.configure({ timeout: 20_000 });

const PORT = 5101;
const BASE = `http://localhost:${PORT}`;
test.use({ baseURL: BASE });

// Here rather than at the end of the test: this still runs when the test times out.
let cleanUp = async () => {};
test.afterEach(() => cleanUp());

test("passwords and login details never appear in the database, the log or a request", async ({ page, context }) => {
  test.setTimeout(150_000);
  const sql = neon(process.env.DATABASE_URL!);
  const email = `e2e-${randomUUID()}@example.com`;
  // New for every run, so a match can only come from this run.
  const marker = (name: string) => `plain-${name}-${randomBytes(9).toString("hex")}`;
  const secrets = {
    master: marker("master"),
    wrong: marker("wrong"),
    newMaster: marker("new-master"),
    name: marker("name"),
    username: marker("username"),
    password: marker("password"),
    changed: marker("changed"),
  };
  // As text or in hex (how Postgres prints bytes), also inside any longer base64 value, which is decoded first.
  const found = (text: string) => {
    const decoded = (text.match(/[A-Za-z0-9+/_-]{16,}={0,2}/g) ?? []).map((v) => Buffer.from(v, "base64").toString());
    const all = [text, ...decoded].join("\n");
    return Object.entries(secrets)
      .filter(([, value]) => all.includes(value) || all.includes(Buffer.from(value).toString("hex")))
      .map(([name]) => name);
  };
  // The search itself works: it sees a secret in an unencrypted payload, however it is written.
  const plain = Buffer.from(JSON.stringify({ name: "x", password: secrets.password }));
  expect(found(plain.toString("base64"))).toEqual(["password"]);
  expect(found(`\\x${plain.toString("hex")}`)).toEqual(["password"]);

  // Every row of every table, as text.
  const dump = async () => {
    const tables = await sql`select table_name from information_schema.tables where table_schema = 'public'`;
    const rows = [];
    for (const { table_name } of tables) {
      rows.push(...(await sql.query(`select row_to_json(t)::text as row from "${table_name}" t`)));
    }
    return rows.map((r) => r.row).join("\n");
  };

  // The build was made for the other tests' server. Empty Gmail settings, so no real email is sent.
  const server = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "-p", String(PORT)], {
    env: { ...process.env, NODE_ENV: "production", APP_URL: BASE, GMAIL_USER: "", GMAIL_APP_PASSWORD: "" },
  });
  cleanUp = async () => {
    server.kill();
    await sql`delete from users where email = ${email}`;
  };
  let log = "";
  server.stdout.on("data", (chunk) => (log += chunk));
  server.stderr.on("data", (chunk) => (log += chunk));

  const sent: string[] = [];
  page.on("request", (r) => sent.push(`${r.url()} ${JSON.stringify(r.headers())} ${r.postData() ?? ""}`));

  const logIn = async (password: string) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Master password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Log in" }).click();
  };
  const insertToken = async (table: "email_verification_tokens" | "password_reset_tokens") => {
    const token = randomBytes(32).toString("base64url");
    await sql.query(
      `insert into ${table} (user_id, token_hash, expires_at)
       select id, $1, now() + interval '30 minutes' from users where email = $2`,
      [createHash("sha256").update(token).digest("hex"), email],
    );
    return token;
  };

  await expect.poll(() => fetch(`${BASE}/login`).then((r) => r.status, () => 0)).toBe(200);
  await context.setExtraHTTPHeaders({ "x-forwarded-for": `10.${randomInt(256)}.${randomInt(256)}.${randomInt(256)}` });

  await page.goto("/signup");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Master password", { exact: true }).fill(secrets.master);
  await page.getByLabel("Confirm master password", { exact: true }).fill(secrets.master);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();
  await page.goto(`/verify/${await insertToken("email_verification_tokens")}`);
  await page.getByRole("button", { name: "Verify email" }).click();
  await expect(page.getByText("Your email is verified. Log in to continue.")).toBeVisible();

  await logIn(secrets.wrong);
  await expect(page.getByText("Email or master password is incorrect.")).toBeVisible();
  await logIn(secrets.master);
  await page.getByRole("link", { name: "Add login" }).click();
  await page.getByLabel("Name", { exact: true }).fill(secrets.name);
  await page.getByLabel("Username").fill(secrets.username);
  await page.getByLabel("Password", { exact: true }).fill(secrets.password);
  await page.getByRole("button", { name: "Save login" }).click();
  await page.getByRole("link", { name: new RegExp(secrets.name) }).click();
  await page.getByRole("button", { name: "Show", exact: true }).click();
  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByLabel("Password", { exact: true }).fill(secrets.changed);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Login saved." })).toBeVisible();

  // Looked at now, while the saved login is still there.
  const saved = await dump();
  expect(saved).toContain(email);
  expect(found(saved)).toEqual([]);

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/reset");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send reset link" }).click();
  // The app fails to send its email, which is what puts a line in the log.
  await expect.poll(() => log).toContain("Reset email failed");
  await page.goto(`/reset/${await insertToken("password_reset_tokens")}`);
  await page.getByRole("checkbox").check();
  await page.getByLabel("New master password", { exact: true }).fill(secrets.newMaster);
  await page.getByLabel("Confirm new master password", { exact: true }).fill(secrets.newMaster);
  await page.getByRole("button", { name: "Reset and delete my logins" }).click();
  await expect(page.getByText("Your master password was reset. Log in with your new one.")).toBeVisible();
  await logIn(secrets.newMaster);
  await expect(page.getByText("No logins yet")).toBeVisible();

  expect(found(await dump())).toEqual([]);
  expect(found(sent.join("\n"))).toEqual([]);
  // The log was really read: it holds what the server printed above.
  expect(log).toContain("Verification email failed");
  expect(found(log)).toEqual([]);
});
