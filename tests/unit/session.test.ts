import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

// The database is faked. The real expiry rules are checked against the database by hand.
const fake = vi.hoisted(() => ({ found: [] as unknown[], updated: [] as unknown[], set: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/db/client", () => {
  const update = () => ({
    set: (values: unknown) => {
      fake.set(values);
      return { where: () => ({ returning: async () => fake.updated }) };
    },
  });
  // The locked read of the user's timeout, inside the transaction that extends a session.
  const locked = () => ({ from: () => ({ where: () => ({ for: async () => fake.found }) }) });
  return {
    db: {
      select: () => ({ from: () => ({ innerJoin: () => ({ where: async () => fake.found }) }) }),
      transaction: async (run: (tx: object) => unknown) => run({ select: locked, update }),
    },
  };
});

const { GET, POST } = await import("@/app/api/auth/session/route");

const request = (method: string, cookie = "session=abc") =>
  new NextRequest("http://localhost/api/auth/session", { method, headers: cookie ? { cookie } : {} });
const session = (timeout: "1h" | "1d") => ({ id: "s", userId: "u", timeout, expiresAt: new Date(Date.now() + 90_000) });

beforeEach(() => {
  vi.clearAllMocks();
  fake.found = [session("1h")];
  fake.updated = [{ id: "s" }];
});

describe("/api/auth/session", () => {
  it("GET says how long is left without extending", async () => {
    const response = await GET(request("GET"));
    expect(await response.json()).toEqual({ expiresIn: 90, sessionId: "s" });
    expect(fake.set).not.toHaveBeenCalled();
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it.each([
    ["1h", 3600],
    ["1d", 86400],
  ] as const)("POST extends a %s session and its cookie", async (timeout, seconds) => {
    fake.found = [session(timeout)];
    const response = await POST(request("POST"));
    expect(await response.json()).toEqual({ expiresIn: seconds, sessionId: "s" });
    const { lastSeenAt, expiresAt } = fake.set.mock.calls[0][0];
    expect(expiresAt.getTime() - lastSeenAt.getTime()).toBe(seconds * 1000);
    expect(response.headers.get("set-cookie")).toContain(`Max-Age=${seconds}`);
  });

  it.each([
    ["there is no cookie", "", [session("1h")], [{ id: "s" }]],
    ["the session is gone or expired", "session=abc", [], [{ id: "s" }]],
    ["it ends between the check and the update", "session=abc", [session("1h")], []],
  ])("POST answers 401 and removes the cookie when %s", async (_name, cookie, found, updated) => {
    fake.found = found;
    fake.updated = updated;
    const response = await POST(request("POST", cookie));
    expect(response.status).toBe(401);
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
  });
});
