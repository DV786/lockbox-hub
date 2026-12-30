import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => ({ find: vi.fn(), rows: vi.fn(), update: vi.fn(), remove: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/rate-limit", () => ({ rateLimit: async () => null }));
vi.mock("@/lib/auth/session", () => ({ SESSION_COOKIE: "session", findSession: fake.find }));
vi.mock("@/lib/db/client", () => ({
  db: {
    select: () => ({ from: () => ({ where: fake.rows }) }),
    delete: () => ({ where: () => ({ returning: fake.remove }) }),
    update: () => ({ set: (row: unknown) => ({ where: () => ({ returning: () => fake.update(row) }) }) }),
  },
}));

const { GET, PUT, DELETE } = await import("@/app/api/vault/items/[id]/route");

const ID = "123e4567-e89b-42d3-a456-426614174000";
const get = (id = ID, cookie = "session=abc") =>
  GET(new NextRequest(`http://localhost/api/vault/items/${id}`, { headers: { cookie } }), {
    params: Promise.resolve({ id }),
  });

beforeEach(() => {
  vi.resetAllMocks();
  fake.find.mockResolvedValue({ userId: "u" });
});

describe("GET /api/vault/items/[id]", () => {
  it("refuses a request without a live session", async () => {
    fake.find.mockResolvedValue(null);
    expect((await get()).status).toBe(401);
    expect(fake.rows).not.toHaveBeenCalled();
  });

  it("does not ask the database about an id that is not a uuid", async () => {
    expect((await get("1 or 1=1")).status).toBe(404);
    expect(fake.rows).not.toHaveBeenCalled();
  });

  it("answers 404 when the user has no such item", async () => {
    fake.rows.mockResolvedValue([]);
    expect((await get()).status).toBe(404);
  });

  it("returns the item as base64 and forbids caching", async () => {
    fake.rows.mockResolvedValue([{ id: ID, encryptedPayload: Buffer.from("secret"), iv: Buffer.alloc(12) }]);
    const response = await get();

    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({ id: ID, encryptedPayload: "c2VjcmV0", iv: "AAAAAAAAAAAAAAAA" });
  });
});

const b64 = (length: number) => Buffer.alloc(length, 1).toString("base64");
const good = { encryptedPayload: b64(40), iv: b64(12) };
const put = (body: unknown, id = ID) =>
  PUT(
    new NextRequest(`http://localhost/api/vault/items/${id}`, {
      method: "PUT",
      headers: { cookie: "session=abc", "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({ id }) },
  );

describe("PUT /api/vault/items/[id]", () => {
  it("refuses without a session, for a bad id, and for a bad body, without writing", async () => {
    fake.find.mockResolvedValueOnce(null);
    expect((await put(good)).status).toBe(401);
    expect((await put(good, "not-a-uuid")).status).toBe(404);
    expect((await put({ ...good, userId: "someone-else" })).status).toBe(400);
    expect(fake.update).not.toHaveBeenCalled();
  });

  it("answers 404 when the user has no such item", async () => {
    fake.update.mockResolvedValue([]);
    expect((await put(good)).status).toBe(404);
  });

  it("replaces the encrypted bytes", async () => {
    fake.update.mockResolvedValue([{ id: ID }]);
    const response = await put(good);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: ID });
    expect(fake.update).toHaveBeenCalledWith({ encryptedPayload: Buffer.alloc(40, 1), iv: Buffer.alloc(12, 1) });
  });
});

const del = (id = ID) =>
  DELETE(
    new NextRequest(`http://localhost/api/vault/items/${id}`, { method: "DELETE", headers: { cookie: "session=abc" } }),
    { params: Promise.resolve({ id }) },
  );

describe("DELETE /api/vault/items/[id]", () => {
  it("refuses without a session or for a bad id, without deleting", async () => {
    fake.find.mockResolvedValueOnce(null);
    expect((await del()).status).toBe(401);
    expect((await del("not-a-uuid")).status).toBe(404);
    expect(fake.remove).not.toHaveBeenCalled();
  });

  it("answers 404 when the user has no such item, and 200 when it is gone", async () => {
    fake.remove.mockResolvedValueOnce([]).mockResolvedValueOnce([{ id: ID }]);
    expect((await del()).status).toBe(404);
    expect((await del()).status).toBe(200);
  });
});
