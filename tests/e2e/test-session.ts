// A real user and session in the database from .env.local, because pages check sessions on the server.
// Each test gets its own and deletes it afterwards.
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { neon, Pool } from "@neondatabase/serverless";
import { loadEnvConfig } from "@next/env";
import { expect, test as base, type BrowserContext, type Page } from "@playwright/test";
import { fakeLogin, logIn } from "./fake-login";

loadEnvConfig(process.cwd());

export type TestSession = {
  // Puts the session cookie in the browser.
  logIn: (context: BrowserContext) => Promise<void>;
  expire: () => Promise<void>;
  revive: () => Promise<void>;
  addSession: (minutes: number) => Promise<void>;
  // Minutes left on each of the user's sessions, fewest first.
  sessionMinutes: () => Promise<number[]>;
  timeout: () => Promise<string>;
  theme: () => Promise<string>;
  // The vault needs its key in memory, so this goes through the log in page. Returns the key, to make items.
  openVault: (page: Page) => Promise<CryptoKey>;
  addItem: (encryptedPayload: Uint8Array, iv: Uint8Array) => Promise<void>;
  exists: () => Promise<boolean>;
  email: string;
  unverify: () => Promise<void>;
  // Password reset tokens, with the minutes each has left.
  resetTokens: () => Promise<{ hash: string; minutes: number }[]>;
  // Returns the token for the link.
  addResetToken: (options?: { minutes?: number; used?: boolean }) => Promise<string>;
  killResetTokens: () => Promise<void>;
  itemCount: () => Promise<number>;
  // Audit events as "type item-id", oldest first.
  events: () => Promise<string[]>;
  addEvent: (
    type: string,
    options?: { minutesAgo?: number; userAgent?: string; ip?: string; count?: number },
  ) => Promise<void>;
  sessionCount: () => Promise<number>;
  // Changes the password hash in a transaction left open, as a reset in progress would. Returns its commit.
  holdPasswordChange: () => Promise<() => Promise<void>>;
  verifiedAt: () => Promise<number | null>;
  // Saves a 1 hour timeout in a transaction left open, as a settings save in progress would. Returns its commit.
  holdTimeoutChange: () => Promise<() => Promise<void>>;
};

export const test = base.extend<{ session: TestSession }>({
  // Named "provide", not "use", so the React hooks lint rule does not mistake it for a hook.
  session: async ({}, provide) => {
    const sql = neon(process.env.DATABASE_URL!);
    const token = randomBytes(32).toString("base64url");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const email = `e2e-${randomUUID()}@example.com`;
    const [user] = await sql`insert into users (email, email_verified_at, auth_hash, kdf_salt, kdf_params, wrapped_vault_key)
      values (${email}, now(), 'x', '\\x00', '{}', '\\x00') returning id`;

    const addCookie = (context: BrowserContext) =>
      context.addCookies([
        { name: "session", value: token, domain: "localhost", path: "/", httpOnly: true, secure: true, sameSite: "Strict" },
      ]);

    const holdOpen = async (...statements: string[]) => {
      const pool = new Pool({ connectionString: process.env.DATABASE_URL });
      const client = await pool.connect();
      await client.query("begin");
      for (const statement of statements) await client.query(statement, [user.id]);
      return async () => {
        await client.query("commit");
        client.release();
        await pool.end();
      };
    };

    try {
      await sql`insert into sessions (user_id, token_hash, expires_at) values (${user.id}, ${tokenHash}, now() + interval '1 hour')`;
      await provide({
        logIn: addCookie,
        email,
        verifiedAt: async () => {
          const [row] = await sql`select email_verified_at from users where id = ${user.id}`;
          return row.email_verified_at && new Date(row.email_verified_at).getTime();
        },
        sessionCount: async () => (await sql`select 1 from sessions where user_id = ${user.id}`).length,
        holdPasswordChange: () => holdOpen("update users set auth_hash = 'changed' where id = $1"),
        holdTimeoutChange: () =>
          holdOpen(
            "update users set session_timeout = '1h' where id = $1",
            "update sessions set expires_at = now() + interval '59 minutes' where user_id = $1",
          ),
        events: async () =>
          (await sql`select event_type, item_id from audit_logs where user_id = ${user.id} order by created_at`).map(
            (row) => `${row.event_type} ${row.item_id}`,
          ),
        addEvent: async (type, { minutesAgo = 0, userAgent = "test", ip = "unknown", count = 1 } = {}) => {
          await sql`insert into audit_logs (user_id, event_type, user_agent, ip_address, created_at)
            select ${user.id}, ${type}::audit_event_type, ${userAgent}, ${ip}, now() - make_interval(mins => ${minutesAgo})
            from generate_series(1, ${count})`;
        },
        itemCount: async () => (await sql`select 1 from vault_items where user_id = ${user.id}`).length,
        addResetToken: async ({ minutes = 30, used = false } = {}) => {
          const link = randomBytes(32).toString("base64url");
          await sql`insert into password_reset_tokens (user_id, token_hash, expires_at, used_at)
            values (${user.id}, ${createHash("sha256").update(link).digest("hex")},
              now() + make_interval(mins => ${minutes}), case when ${used} then now() end)`;
          return link;
        },
        killResetTokens: async () => {
          await sql`delete from password_reset_tokens where user_id = ${user.id}`;
        },
        unverify: async () => {
          await sql`update users set email_verified_at = null where id = ${user.id}`;
        },
        resetTokens: async () =>
          (await sql`select token_hash, extract(epoch from expires_at - now()) / 60 as minutes
            from password_reset_tokens where user_id = ${user.id}`).map((row) => ({
            hash: row.token_hash,
            minutes: Number(row.minutes),
          })),
        openVault: async (page) => {
          await addCookie(page.context());
          const { vaultKey } = await fakeLogin(page);
          await logIn(page);
          await expect(page.getByRole("heading", { name: "Vault", exact: true })).toBeVisible();
          return vaultKey;
        },
        addItem: async (encryptedPayload, iv) => {
          const hex = (bytes: Uint8Array) => Buffer.from(bytes).toString("hex");
          await sql`insert into vault_items (user_id, encrypted_payload, iv)
            values (${user.id}, decode(${hex(encryptedPayload)}, 'hex'), decode(${hex(iv)}, 'hex'))`;
        },
        exists: async () => (await sql`select 1 from sessions where token_hash = ${tokenHash}`).length > 0,
        addSession: async (minutes) => {
          await sql`insert into sessions (user_id, token_hash, expires_at)
            values (${user.id}, ${randomUUID()}, now() + make_interval(mins => ${minutes}))`;
        },
        sessionMinutes: async () =>
          (await sql`select extract(epoch from expires_at - now()) / 60 as minutes from sessions
            where user_id = ${user.id} order by expires_at`).map((row) => Number(row.minutes)),
        timeout: async () => (await sql`select session_timeout from users where id = ${user.id}`)[0].session_timeout,
        theme: async () => (await sql`select theme from users where id = ${user.id}`)[0].theme,
        revive: async () => {
          await sql`update sessions set expires_at = now() + interval '1 hour' where token_hash = ${tokenHash}`;
        },
        expire: async () => {
          await sql`update sessions set expires_at = now() - interval '1 second' where token_hash = ${tokenHash}`;
        },
      });
    } finally {
      // Sessions go with the user.
      await sql`delete from users where id = ${user.id}`;
    }
  },
});

// Encrypts a login with the vault key, as the app does, and saves it for the test user.
export async function addLogin(session: TestSession, key: CryptoKey, login: Record<string, string>) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(JSON.stringify(login));
  await session.addItem(new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data)), iv);
}

export { expect } from "@playwright/test";
