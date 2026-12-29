import { beforeEach, describe, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => ({
  confirm: vi.fn(),
  rateLimit: vi.fn(async (): Promise<Response | null> => null),
  clearLimit: vi.fn(async () => {}),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/rate-limit", () => ({
  rateLimit: fake.rateLimit,
  clearLimit: fake.clearLimit,
  clientIp: () => "203.0.113.5",
  loginKey: (email: string, ip: string) => `${email} ${ip}`,
}));
vi.mock("@/lib/auth/password-reset", () => ({ confirmReset: fake.confirm }));

const { POST } = await import("@/app/api/auth/reset/confirm/route");

const bytes = (length: number) => Buffer.alloc(length, 1).toString("base64");
const body = {
  token: "a".repeat(43),
  kdfSalt: bytes(16),
  kdfParams: { memoryKiB: 65536, iterations: 3, parallelism: 1 },
  authKey: bytes(32),
  wrappedVaultKey: bytes(60),
};
const post = (value: unknown) =>
  POST(
    new Request("http://localhost/api/auth/reset/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(value),
    }),
  );

beforeEach(() => vi.clearAllMocks());

describe("POST /api/auth/reset/confirm", () => {
  it("resets, then clears the log in count for that email", async () => {
    fake.confirm.mockResolvedValue("person@example.com");
    expect((await post(body)).status).toBe(200);
    expect(fake.rateLimit).toHaveBeenCalledWith(["resetConfirmIp", "203.0.113.5"]);
    expect(fake.clearLimit).toHaveBeenCalledWith("loginAccount", "person@example.com");
  });

  it("answers invalid_token for a dead link", async () => {
    fake.confirm.mockResolvedValue(null);
    const response = await post(body);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "invalid_token" });
    expect(fake.clearLimit).not.toHaveBeenCalled();
  });

  it("does nothing for bad input or over the limit", async () => {
    expect((await post({ ...body, password: "sent by mistake" })).status).toBe(400);
    expect((await post({ ...body, authKey: bytes(5) })).status).toBe(400);
    fake.rateLimit.mockResolvedValueOnce(new Response(null, { status: 429 }));
    expect((await post(body)).status).toBe(429);
    expect(fake.confirm).not.toHaveBeenCalled();
  });

  it("still answers 200 when only clearing the count fails, and logs nothing sensitive", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    fake.confirm.mockResolvedValueOnce("person@example.com").mockRejectedValueOnce(new Error(body.authKey));
    fake.clearLimit.mockRejectedValueOnce(new Error("person@example.com"));
    expect((await post(body)).status).toBe(200);
    expect((await post(body)).status).toBe(500);
    expect(log.mock.calls).toEqual([["Log in limit was not cleared"], ["Reset failed"]]);
    log.mockRestore();
  });
});
