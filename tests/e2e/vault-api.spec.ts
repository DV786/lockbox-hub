import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { expect, test } from "./test-session";

const path = "/api/vault/items";

test("the vault list needs a live session", async ({ page, context, session }) => {
  expect((await page.request.get(path)).status()).toBe(401);
  expect((await page.request.post(path, { data: {} })).status()).toBe(401);
  const unknown = await page.request.get(path, { headers: { cookie: "session=unknown" } });
  expect(unknown.status()).toBe(401);

  await session.logIn(context);
  await session.expire();
  // The cookie is set as a header because the request client does not send Secure cookies over http.
  const [cookie] = await context.cookies();
  const expired = await page.request.get(path, { headers: { cookie: `session=${cookie.value}` } });
  expect(expired.status()).toBe(401);
});

test("each user sees only their own items", async ({ page, context, session }) => {
  const sql = neon(process.env.DATABASE_URL!);
  await session.logIn(context);
  const [cookie] = await context.cookies();
  const headers = { cookie: `session=${cookie.value}` };

  const [other] = await sql`insert into users (email, auth_hash, kdf_salt, kdf_params, wrapped_vault_key)
    values (${`e2e-${randomUUID()}@example.com`}, 'x', '\\x00', '{}', '\\x00') returning id`;
  try {
    const own = async () => (await (await page.request.get(path, { headers })).json()).items;
    await sql`insert into vault_items (user_id, encrypted_payload, iv) values (${other.id}, '\\x02', '\\x02')`;
    expect(await own()).toEqual([]);
    const [theirs] = await sql`select id from vault_items where user_id = ${other.id}`;
    expect((await page.request.get(`${path}/${theirs.id}`, { headers })).status()).toBe(404);
    const change = { encryptedPayload: Buffer.alloc(40, 9).toString("base64"), iv: Buffer.alloc(12, 9).toString("base64") };
    expect((await page.request.put(`${path}/${theirs.id}`, { headers, data: change })).status()).toBe(404);
    expect((await page.request.delete(`${path}/${theirs.id}`, { headers })).status()).toBe(404);
    const [unchanged] = await sql`select iv from vault_items where id = ${theirs.id}`;
    expect(unchanged.iv).toEqual(Buffer.from([2]));

    await sql`insert into vault_items (user_id, encrypted_payload, iv)
      select user_id, '\\x01', '\\x01' from sessions where token_hash = encode(sha256(${cookie.value}::bytea), 'hex')`;
    expect(await own()).toEqual([{ id: expect.any(String), encryptedPayload: "AQ==", iv: "AQ==", version: 1 }]);
  } finally {
    await sql`delete from users where id = ${other.id}`;
  }
});
