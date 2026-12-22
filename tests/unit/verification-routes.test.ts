import { beforeEach, describe, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => ({ verify: vi.fn(), resend: vi.fn(), later: [] as (() => unknown)[] }));
vi.mock("server-only", () => ({}));
const limit = vi.hoisted(() => ({ rateLimit: vi.fn(async (): Promise<Response | null> => null), clearLimit: vi.fn() }));
vi.mock("@/lib/auth/rate-limit", () => ({ ...limit, clientIp: () => "203.0.113.5" }));
vi.mock("next/server", () => ({ after: (task: () => unknown) => fake.later.push(task) }));
vi.mock("@/lib/auth/verification", () => ({ verifyEmail: fake.verify, resendVerification: fake.resend }));

const verify = (await import("@/app/api/auth/verify/route")).POST;
const resend = (await import("@/app/api/auth/resend/route")).POST;

const post = (body: unknown) =>
  new Request("http://localhost/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
const token = "a".repeat(43);

beforeEach(() => {
  vi.clearAllMocks();
  fake.later.length = 0;
});

describe("POST /api/auth/verify", () => {
  it("answers 200 for a good token and 400 for a used or expired one", async () => {
    fake.verify.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    expect((await verify(post({ token }))).status).toBe(200);
    expect((await verify(post({ token }))).status).toBe(400);
  });

  it("rejects a malformed token without asking the database", async () => {
    expect((await verify(post({ token: "short" }))).status).toBe(400);
    expect(fake.verify).not.toHaveBeenCalled();
  });

  it("answers 500 without logging the token", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    fake.verify.mockRejectedValue(new Error(token));
    expect((await verify(post({ token }))).status).toBe(500);
    expect(log.mock.calls).toEqual([["Email verification failed"]]);
    log.mockRestore();
  });
});

describe("POST /api/auth/resend", () => {
  it("replies before looking the email up, and hides a failed send", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    fake.resend.mockRejectedValue(new Error("boom"));

    const response = await resend(post({ email: " Person@Example.com " }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({});
    expect(fake.resend).not.toHaveBeenCalled();

    await fake.later[0]();
    expect(fake.resend).toHaveBeenCalledWith("person@example.com");
    expect(log.mock.calls).toEqual([["Verification email failed"]]);
    log.mockRestore();
  });

  it("stops at the rate limit without sending", async () => {
    limit.rateLimit.mockResolvedValueOnce(new Response("{}", { status: 429 }));
    expect((await resend(post({ email: "person@example.com" }))).status).toBe(429);
    expect(limit.rateLimit).toHaveBeenCalledWith(["resendIp", "203.0.113.5"], ["resendEmail", "person@example.com"]);
    expect(fake.later).toHaveLength(0);
  });

  it("answers 400 to a bad email", async () => {
    expect((await resend(post({ email: "nope" }))).status).toBe(400);
    expect(fake.later).toHaveLength(0);
  });
});
