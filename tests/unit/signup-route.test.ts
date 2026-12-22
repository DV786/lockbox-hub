import { argon2Verify } from "hash-wasm";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_KDF_PARAMS } from "@/lib/crypto/config";

// The database is faked: these tests check what the route stores and answers.
const fake = vi.hoisted(() => ({
  values: vi.fn(),
  returning: vi.fn(),
  send: vi.fn(),
  later: [] as (() => unknown)[],
}));
vi.mock("next/server", () => ({ after: (task: () => unknown) => fake.later.push(task) }));
vi.mock("@/lib/auth/verification", () => ({ sendVerification: fake.send }));
vi.mock("server-only", () => ({}));
const limit = vi.hoisted(() => ({ rateLimit: vi.fn(async (): Promise<Response | null> => null), clearLimit: vi.fn() }));
vi.mock("@/lib/auth/rate-limit", () => ({ ...limit, clientIp: () => "203.0.113.5" }));
vi.mock("@/lib/db/client", () => ({
  db: {
    insert: () => ({
      values: (row: unknown) => {
        fake.values(row);
        return { onConflictDoNothing: () => ({ returning: fake.returning }) };
      },
    }),
  },
}));

const { POST } = await import("@/app/api/auth/signup/route");

const authKey = Buffer.alloc(32, 9);
const body = {
  email: "Person@Example.com",
  kdfSalt: Buffer.alloc(16, 1).toString("base64"),
  kdfParams: DEFAULT_KDF_PARAMS,
  authKey: authKey.toString("base64"),
  wrappedVaultKey: Buffer.alloc(60, 2).toString("base64"),
};

const post = (payload: string, type = "application/json") =>
  POST(
    new Request("http://localhost/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": type },
      body: payload,
    }),
  );

describe("POST /api/auth/signup", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fake.later.length = 0;
    fake.returning.mockResolvedValue([{ id: "new-id" }]);
  });

  it("stores the user with a hash of the auth key, never the key itself", async () => {
    const response = await post(JSON.stringify(body));
    expect(response.status).toBe(201);

    const row = fake.values.mock.calls[0][0];
    expect(row.email).toBe("person@example.com");
    expect(row.kdfSalt).toEqual(Buffer.alloc(16, 1));
    expect(JSON.parse(row.kdfParams)).toEqual(DEFAULT_KDF_PARAMS);
    expect(row.wrappedVaultKey).toEqual(Buffer.alloc(60, 2));
    expect(row.authHash).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    expect(row.authHash).not.toContain(body.authKey);
    expect(await argon2Verify({ password: authKey, hash: row.authHash })).toBe(true);
  });

  it("sends the verification email after replying, and a failed send does not fail the sign up", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    fake.send.mockRejectedValue(new Error("provider down"));

    expect((await post(JSON.stringify(body))).status).toBe(201);
    expect(fake.send).not.toHaveBeenCalled();
    await fake.later[0]();
    expect(fake.send).toHaveBeenCalledWith("new-id", "person@example.com");
    expect(log.mock.calls).toEqual([["Verification email failed"]]);
    log.mockRestore();
  });

  it("stops at the rate limit before storing anything", async () => {
    limit.rateLimit.mockResolvedValueOnce(new Response("{}", { status: 429 }));
    expect((await post(JSON.stringify(body))).status).toBe(429);
    expect(limit.rateLimit).toHaveBeenCalledWith(["signupIp", "203.0.113.5"]);
    expect(fake.values).not.toHaveBeenCalled();
  });

  it("answers 409 when the email is taken", async () => {
    fake.returning.mockResolvedValue([]);
    const response = await post(JSON.stringify(body));
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: "account_unavailable" });
  });

  it.each([
    ["invalid input", JSON.stringify({ ...body, authKey: "x" }), "application/json"],
    ["broken JSON", "{", "application/json"],
    ["a form-style content type", JSON.stringify(body), "text/plain"],
  ])("answers 400 to %s and stores nothing", async (_name, payload, type) => {
    const response = await post(payload, type);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "invalid_input" });
    expect(fake.values).not.toHaveBeenCalled();
  });

  it("answers 500 without logging or returning database details", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    fake.returning.mockRejectedValue(new Error(`insert failed: ${body.authKey}`));

    const response = await post(JSON.stringify(body));
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: "server_error" });
    expect(log.mock.calls).toEqual([["Sign up failed"]]);
    log.mockRestore();
  });
});
