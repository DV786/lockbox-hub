import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => ({ find: vi.fn(), change: vi.fn(), refresh: vi.fn(), set: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/db/client", () => ({
  db: { update: () => ({ set: (values: unknown) => ({ where: async () => fake.set(values) }) }) },
}));
vi.mock("@/lib/auth/session", () => ({
  findSession: fake.find,
  changeTimeout: fake.change,
  refreshSession: fake.refresh,
  SESSION_COOKIE: "session",
}));

const { PUT } = await import("@/app/api/settings/route");

const put = (body: unknown, cookie = "session=abc") =>
  PUT(
    new NextRequest("http://localhost/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...(cookie && { cookie }) },
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  vi.clearAllMocks();
  fake.find.mockResolvedValue({ userId: "user-id" });
  fake.refresh.mockResolvedValue({ name: "session", value: "abc", maxAge: 3600 });
});

describe("PUT /api/settings", () => {
  it("saves the timeout for the session's user and renews the cookie", async () => {
    const response = await put({ sessionTimeout: "1h" });
    expect(response.status).toBe(200);
    expect(fake.change).toHaveBeenCalledWith("user-id", "1h");
    expect(response.headers.get("set-cookie")).toContain("Max-Age=3600");
  });

  it("saves the theme without touching the sessions", async () => {
    expect((await put({ theme: "light" })).status).toBe(200);
    expect(fake.set).toHaveBeenCalledWith({ theme: "light" });
    expect(fake.change).not.toHaveBeenCalled();
  });

  it.each([
    ["no cookie", { sessionTimeout: "1h" }, "", 401],
    ["an empty body", {}, "session=abc", 400],
    ["another theme", { theme: "blue" }, "session=abc", 400],
    ["another length", { sessionTimeout: "1w" }, "session=abc", 400],
    ["a user id from the browser", { sessionTimeout: "1h", userId: "other" }, "session=abc", 400],
  ])("changes nothing with %s", async (_name, body, cookie, status) => {
    expect((await put(body, cookie)).status).toBe(status);
    expect(fake.change).not.toHaveBeenCalled();
  });
});
