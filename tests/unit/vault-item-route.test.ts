import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => ({ find: vi.fn(), rows: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/session", () => ({ SESSION_COOKIE: "session", findSession: fake.find }));
vi.mock("@/lib/db/client", () => ({ db: { select: () => ({ from: () => ({ where: fake.rows }) }) } }));

const { GET } = await import("@/app/api/vault/items/[id]/route");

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
