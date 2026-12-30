import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => ({ find: vi.fn(), rows: vi.fn(), insert: vi.fn(), count: vi.fn(), limit: vi.fn() }));
vi.mock("@/lib/auth/rate-limit", () => ({ rateLimit: fake.limit }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/session", () => ({ SESSION_COOKIE: "session", findSession: fake.find }));
vi.mock("@/lib/db/client", () => ({
  db: {
    select: () => ({ from: () => ({ where: () => ({ orderBy: fake.rows }) }) }),
    transaction: async (run: (tx: object) => unknown) =>
      run({
        select: () => ({ from: () => ({ where: () => ({ for: async () => [] }) }) }),
        $count: fake.count,
        insert: () => ({ values: (row: unknown) => ({ returning: () => fake.insert(row) }) }),
      }),
  },
}));

const { GET, POST } = await import("@/app/api/vault/items/route");

const request = (cookie?: string) =>
  new NextRequest("http://localhost/api/vault/items", { headers: cookie ? { cookie } : {} });

beforeEach(() => {
  vi.resetAllMocks();
  fake.find.mockResolvedValue({ userId: "u" });
  fake.count.mockResolvedValue(0);
});

describe("GET /api/vault/items", () => {
  it("refuses a request without a cookie before touching the database", async () => {
    expect((await GET(request())).status).toBe(401);
    expect(fake.find).not.toHaveBeenCalled();
    expect(fake.rows).not.toHaveBeenCalled();
  });

  it("refuses a cookie with no live session", async () => {
    fake.find.mockResolvedValue(null);
    const response = await GET(request("session=abc"));
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "no_session" });
    expect(fake.rows).not.toHaveBeenCalled();
  });

  it("returns the items as base64 and forbids caching", async () => {
    fake.rows.mockResolvedValue([{ id: "1", encryptedPayload: Buffer.from("secret"), iv: Buffer.alloc(12), version: 1 }]);
    const response = await GET(request("session=abc"));

    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({
      items: [{ id: "1", encryptedPayload: "c2VjcmV0", iv: "AAAAAAAAAAAAAAAA", version: 1 }],
    });
  });

  it("answers a database error with a fixed message", async () => {
    fake.rows.mockRejectedValue(new Error("details"));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await GET(request("session=abc"));

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: "server_error" });
    expect(log).toHaveBeenCalledWith("Vault list failed");
    log.mockRestore();
  });
});

const save = (body: unknown, cookie = "session=abc", type = "application/json") =>
  POST(
    new NextRequest("http://localhost/api/vault/items", {
      method: "POST",
      headers: { cookie, "content-type": type },
      body: JSON.stringify(body),
    }),
  );
const b64 = (length: number) => Buffer.alloc(length, 1).toString("base64");
const good = { encryptedPayload: b64(40), iv: b64(12) };

describe("POST /api/vault/items", () => {
  it("refuses a request without a session", async () => {
    fake.find.mockResolvedValue(null);
    expect((await save(good)).status).toBe(401);
    expect(fake.insert).not.toHaveBeenCalled();
  });

  it.each([
    ["a short payload", { ...good, encryptedPayload: b64(16) }],
    ["a huge payload", { ...good, encryptedPayload: b64(32 * 1024 + 1) }],
    ["a wrong IV length", { ...good, iv: b64(16) }],
    ["a user id", { ...good, userId: "someone-else" }],
    ["a plain name", { ...good, name: "Bank" }],
  ])("refuses %s", async (_, body) => {
    expect((await save(body)).status).toBe(400);
    expect(fake.insert).not.toHaveBeenCalled();
  });

  it("refuses a body that is not sent as JSON", async () => {
    expect((await save(good, "session=abc", "text/plain")).status).toBe(400);
  });

  it("refuses a login over the limit of one account", async () => {
    fake.count.mockResolvedValue(1000);
    const response = await save(good);
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: "vault_full" });
    expect(fake.insert).not.toHaveBeenCalled();
  });

  it("does not save when there were too many saves", async () => {
    fake.limit.mockResolvedValue(Response.json({ error: "rate_limited" }, { status: 429 }));
    expect((await save(good)).status).toBe(429);
    expect(fake.limit).toHaveBeenCalledWith(["itemSave", "u"]);
    expect(fake.insert).not.toHaveBeenCalled();
  });

  it("refuses a body over the size limit", async () => {
    expect((await save({ ...good, padding: "a".repeat(65 * 1024) })).status).toBe(400);
  });

  it("saves the bytes for the user of the session", async () => {
    fake.insert.mockResolvedValue([{ id: "new" }]);
    const response = await save(good);

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ id: "new" });
    expect(fake.insert).toHaveBeenCalledWith({ userId: "u", encryptedPayload: Buffer.alloc(40, 1), iv: Buffer.alloc(12, 1) });
  });
});
