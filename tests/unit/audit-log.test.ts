import { beforeEach, describe, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[], fail: false }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/db/client", () => ({
  db: {
    insert: () => ({
      values: async (row: Record<string, unknown>) => {
        if (fake.fail) throw new Error("secret detail");
        fake.rows.push(row);
      },
    }),
  },
}));

const { logEvent } = await import("@/lib/audit/log");

const headers = new Headers({ "x-forwarded-for": "203.0.113.5, 10.0.0.1", "user-agent": "a".repeat(600) });

beforeEach(() => {
  fake.rows.length = 0;
  fake.fail = false;
});

describe("logEvent", () => {
  it("saves the event with the first IP and a capped user agent, and nothing else", async () => {
    const extra = { userId: "u", eventType: "password_copied" as const, itemId: "i", password: "x" };
    await logEvent(extra, headers);
    expect(fake.rows).toEqual([
      { userId: "u", eventType: "password_copied", itemId: "i", ipAddress: "203.0.113.5", userAgent: "a".repeat(512) },
    ]);
  });

  it("saves a failed log in with no user and no browser", async () => {
    await logEvent({ userId: null, eventType: "login_failure" }, new Headers());
    expect(fake.rows[0]).toMatchObject({ userId: null, ipAddress: "unknown", userAgent: null });
  });

  it("does not throw when saving fails, and logs no detail", async () => {
    fake.fail = true;
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(logEvent({ userId: "u", eventType: "login_success" }, headers)).resolves.toBeUndefined();
    expect(error.mock.calls).toEqual([["Audit event was not saved"]]);
    error.mockRestore();
  });
});
