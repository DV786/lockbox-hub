// A real user and session in the database from .env.local, because pages check sessions on the server.
// Each test gets its own and deletes it afterwards.
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { loadEnvConfig } from "@next/env";
import { test as base, type BrowserContext } from "@playwright/test";

loadEnvConfig(process.cwd());

export type TestSession = {
  // Puts the session cookie in the browser.
  logIn: (context: BrowserContext) => Promise<void>;
  expire: () => Promise<void>;
};

export const test = base.extend<{ session: TestSession }>({
  // Named "provide", not "use", so the React hooks lint rule does not mistake it for a hook.
  session: async ({}, provide) => {
    const sql = neon(process.env.DATABASE_URL!);
    const token = randomBytes(32).toString("base64url");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const [user] = await sql`insert into users (email, email_verified_at, auth_hash, kdf_salt, kdf_params, wrapped_vault_key)
      values (${`e2e-${randomUUID()}@example.com`}, now(), 'x', '\\x00', '{}', '\\x00') returning id`;

    try {
      await sql`insert into sessions (user_id, token_hash, expires_at) values (${user.id}, ${tokenHash}, now() + interval '1 hour')`;
      await provide({
        logIn: (context) =>
          context.addCookies([
            { name: "session", value: token, domain: "localhost", path: "/", httpOnly: true, secure: true, sameSite: "Strict" },
          ]),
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

export { expect } from "@playwright/test";
