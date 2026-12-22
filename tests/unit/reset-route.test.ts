import { beforeEach, describe, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => ({
  request: vi.fn(),
  rateLimit: vi.fn(async (): Promise<Response | null> => null),
  later: [] as (() => unknown)[],
}));
vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ after: (task: () => unknown) => fake.later.push(task) }));
vi.mock("@/lib/auth/rate-limit", () => ({ rateLimit: fake.rateLimit, clientIp: () => "203.0.113.5" }));
vi.mock("@/lib/auth/password-reset", () => ({ requestReset: fake.request }));

const { POST } = await import("@/app/api/auth/reset/route");

const post = (body: unknown) =>
  POST(
    new Request("http://localhost/api/auth/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  vi.clearAllMocks();
  fake.later.length = 0;
});

describe("POST /api/auth/reset", () => {
  it("counts by IP and by email, and replies before looking the email up", async () => {
    fake.request.mockResolvedValue(undefined);
    expect((await post({ email: " Person@Example.com " })).status).toBe(200);
    expect(fake.rateLimit).toHaveBeenCalledWith(["resetIp", "203.0.113.5"], ["resetEmail", "person@example.com"]);
    expect(fake.request).not.toHaveBeenCalled();

    await fake.later[0]();
    expect(fake.request).toHaveBeenCalledWith("person@example.com");
  });

  it("rejects bad input, and does nothing when over the limit", async () => {
    expect((await post({ email: "nope" })).status).toBe(400);
    expect((await post({ email: "a@b.co", password: "x" })).status).toBe(400);
    fake.rateLimit.mockResolvedValueOnce(new Response(null, { status: 429 }));
    expect((await post({ email: "a@b.co" })).status).toBe(429);
    expect(fake.later).toHaveLength(0);
  });

  it("logs a failed send without the email or the error", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    fake.request.mockRejectedValue(new Error("a@b.co"));
    await post({ email: "a@b.co" });
    await fake.later[0]();
    expect(log.mock.calls).toEqual([["Reset email failed"]]);
    log.mockRestore();
  });
});
