import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => ({ find: vi.fn(), rows: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/session", () => ({ SESSION_COOKIE: "session", findSession: fake.find }));
vi.mock("@/lib/db/client", () => ({
  db: { select: () => ({ from: () => ({ where: () => ({ orderBy: fake.rows }) }) }) },
}));

const { GET } = await import("@/app/api/vault/items/route");

const request = (cookie?: string) =>
  new NextRequest("http://localhost/api/vault/items", { headers: cookie ? { cookie } : {} });

beforeEach(() => {
  vi.resetAllMocks();
  fake.find.mockResolvedValue({ userId: "u" });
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
