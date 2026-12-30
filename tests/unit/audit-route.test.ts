import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => ({
  session: vi.fn(),
  logEvent: vi.fn(),
  items: [] as unknown[],
  limit: vi.fn(),
}));
vi.mock("@/lib/auth/rate-limit", () => ({ rateLimit: fake.limit }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/session", () => ({ findSession: fake.session, SESSION_COOKIE: "session" }));
vi.mock("@/lib/audit/log", () => ({ logEvent: fake.logEvent }));
vi.mock("@/lib/db/client", () => ({ db: { select: () => ({ from: () => ({ where: async () => fake.items }) }) } }));

const { POST } = await import("@/app/api/audit/route");

const itemId = "3f2b1c9e-8a4d-4f6b-9c1e-2d5a7b8c9d0e";
const post = (body: unknown, cookie = "session=abc") =>
  POST(
    new NextRequest("http://localhost/api/audit", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(cookie && { cookie }) },
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  vi.clearAllMocks();
  fake.session.mockResolvedValue({ userId: "user-id" });
  fake.items = [{ id: itemId }];
});

describe("POST /api/audit", () => {
  it("records nothing when there were too many events", async () => {
    fake.limit.mockResolvedValueOnce(Response.json({ error: "rate_limited" }, { status: 429 }));
    expect((await post({ eventType: "password_copied", itemId })).status).toBe(429);
    expect(fake.limit).toHaveBeenCalledWith(["auditEvent", "user-id"]);
    expect(fake.logEvent).not.toHaveBeenCalled();
  });

  it.each(["password_viewed", "password_copied"])("records %s for the session's user", async (eventType) => {
    expect((await post({ eventType, itemId })).status).toBe(200);
    expect(fake.logEvent.mock.calls[0][0]).toEqual({ userId: "user-id", eventType, itemId });
  });

  it.each([
    ["no cookie", { eventType: "password_viewed", itemId }, "", 401],
    ["a log in event", { eventType: "login_success", itemId }, "session=abc", 400],
    ["no item id", { eventType: "password_viewed" }, "session=abc", 400],
    ["a user id from the browser", { eventType: "password_viewed", itemId, userId: "other" }, "session=abc", 400],
  ])("records nothing for %s", async (_name, body, cookie, status) => {
    expect((await post(body, cookie)).status).toBe(status);
    expect(fake.logEvent).not.toHaveBeenCalled();
  });

  it("records nothing for an item that is not yours", async () => {
    fake.items = [];
    expect((await post({ eventType: "password_viewed", itemId })).status).toBe(404);
    expect(fake.logEvent).not.toHaveBeenCalled();
  });
});
