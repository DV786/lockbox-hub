import { afterAll, describe, expect, it, vi } from "vitest";

// "server-only" throws outside Next.js. No connection is opened: the pool connects on first query.
vi.mock("server-only", () => ({}));
vi.stubEnv("DATABASE_URL", "postgres://user:secret@localhost/db");

describe("database client", () => {
  afterAll(() => vi.unstubAllEnvs());

  it("handles idle connection errors without crashing or logging details", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const { db } = await import("@/lib/db/client");

    expect(() => db.$client.emit("error", new Error("user:secret"))).not.toThrow();
    expect(log).toHaveBeenCalledWith("Database pool: idle connection error");
    expect(JSON.stringify(log.mock.calls)).not.toContain("secret");
    log.mockRestore();
  });
});
