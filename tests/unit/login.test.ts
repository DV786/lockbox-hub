import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_KDF_PARAMS } from "@/lib/crypto/config";

// The database is faked: one list of rows to return, and a record of what was inserted.
const fake = vi.hoisted(() => ({ rows: [] as unknown[], inserted: [] as Record<string, unknown>[], changed: false }));
vi.mock("server-only", () => ({}));
const limit = vi.hoisted(() => ({ rateLimit: vi.fn(async (): Promise<Response | null> => null), clearLimit: vi.fn() }));
vi.mock("@/lib/auth/rate-limit", async (original) => ({ ...(await original<object>()), ...limit }));
vi.mock("@/lib/db/client", () => ({
  db: {
    select: () => ({ from: () => ({ where: async () => fake.rows }) }),
    // Creating a session: the locked read finds the user unless the password changed meanwhile.
    transaction: async (run: (tx: object) => unknown) =>
      run({
        select: () => ({ from: () => ({ where: () => ({ for: async () => (fake.changed ? [] : [{ timeout: "1h" }]) }) }) }),
        insert: () => ({ values: async (row: Record<string, unknown>) => void fake.inserted.push(row) }),
      }),
  },
}));
// Events are recorded after the reply; here the task runs at once and the writer is a spy.
const audit = vi.hoisted(() => ({ logEvent: vi.fn() }));
vi.mock("@/lib/audit/log", () => audit);
vi.mock("next/server", async (original) => ({ ...(await original<object>()), after: (task: () => unknown) => task() }));
vi.stubEnv("SESSION_SECRET", "s".repeat(48));

const paramsRoute = (await import("@/app/api/auth/login/params/route")).POST;
const loginRoute = (await import("@/app/api/auth/login/route")).POST;
const { hashAuthKey } = await import("@/lib/auth/password-hash");
const { hashToken } = await import("@/lib/auth/tokens");

const post = (body: unknown) =>
  new Request("http://localhost/api", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.5, 10.0.0.1", "user-agent": "test" },
    body: JSON.stringify(body),
  });

const email = "person@example.com";
const authKey = Buffer.alloc(32, 9);
const credentials = { email, authKey: authKey.toString("base64") };
const user = {
  id: "user-id",
  authHash: await hashAuthKey(authKey),
  emailVerifiedAt: new Date(),
  wrappedVaultKey: Buffer.alloc(60, 2),
  sessionTimeout: "1h",
  kdfSalt: Buffer.alloc(16, 1),
  kdfParams: JSON.stringify(DEFAULT_KDF_PARAMS),
};

const recorded = () => audit.logEvent.mock.calls.map(([event]) => event);

beforeEach(() => {
  vi.clearAllMocks();
  fake.rows = [user];
  fake.inserted.length = 0;
  fake.changed = false;
});

describe("POST /api/auth/login/params", () => {
  const ask = async (address: string) => (await paramsRoute(post({ email: address }))).json();

  it("returns the stored salt and settings", async () => {
    expect(await ask(email)).toEqual({ kdfSalt: user.kdfSalt.toString("base64"), kdfParams: DEFAULT_KDF_PARAMS });
  });

  it("answers an unknown email the same way, with a salt that stays the same", async () => {
    fake.rows = [];
    const first = await ask("nobody@example.com");
    expect(Object.keys(first).sort()).toEqual(["kdfParams", "kdfSalt"]);
    expect(Buffer.from(first.kdfSalt, "base64")).toHaveLength(16);
    expect(first.kdfParams).toEqual(DEFAULT_KDF_PARAMS);
    expect(await ask("nobody@example.com")).toEqual(first);
    expect((await ask("someone@example.com")).kdfSalt).not.toBe(first.kdfSalt);
  });
});

describe("POST /api/auth/login", () => {
  it("creates a session, sets a locked down cookie and returns the wrapped key", async () => {
    const response = await loginRoute(post(credentials));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ wrappedVaultKey: user.wrappedVaultKey.toString("base64") });

    const cookie = response.headers.get("set-cookie")!;
    for (const part of ["HttpOnly", "Secure", "SameSite=strict", "Path=/", "Max-Age=3600"]) {
      expect(cookie.toLowerCase()).toContain(part.toLowerCase());
    }
    const token = /session=([^;]+)/.exec(cookie)![1];
    expect(fake.inserted).toHaveLength(1);
    expect(fake.inserted[0]).toMatchObject({ userId: "user-id", ipAddress: "203.0.113.5", userAgent: "test" });
    expect(fake.inserted[0].tokenHash).toBe(hashToken(token));
    expect(JSON.stringify(fake.inserted[0])).not.toContain(token);
    expect(recorded()).toEqual([{ userId: "user-id", eventType: "login_success" }]);
  });

  it("gives no session when the password changed after the check", async () => {
    fake.changed = true;
    const response = await loginRoute(post(credentials));
    expect(response.status).toBe(401);
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(fake.inserted).toHaveLength(0);
    expect(recorded()).toEqual([{ userId: "user-id", eventType: "login_failure" }]);
  });

  it("stops at the rate limit, and only the right key clears the email count", async () => {
    limit.rateLimit.mockResolvedValueOnce(new Response("{}", { status: 429 }));
    expect((await loginRoute(post(credentials))).status).toBe(429);
    expect(limit.rateLimit).toHaveBeenCalledWith(
      ["loginIp", "203.0.113.5"],
      // With the address, so wrong tries from elsewhere do not lock the owner out.
      ["loginEmail", `${email} 203.0.113.5`],
      ["loginAccount", email],
    );
    expect(fake.inserted).toHaveLength(0);
    expect(recorded()).toEqual([]);

    await loginRoute(post({ ...credentials, authKey: Buffer.alloc(32, 1).toString("base64") }));
    expect(limit.clearLimit).not.toHaveBeenCalled();
    await loginRoute(post(credentials));
    expect(limit.clearLimit).toHaveBeenCalledWith("loginEmail", `${email} 203.0.113.5`);
    expect(limit.clearLimit).toHaveBeenCalledWith("loginAccount", email);
  });

  it.each([
    ["a wrong key", [user], { ...credentials, authKey: Buffer.alloc(32, 1).toString("base64") }, 401, ["user-id"]],
    ["an unknown email", [], credentials, 401, [null]],
    ["an unverified email", [{ ...user, emailVerifiedAt: null }], credentials, 403, ["user-id"]],
    ["bad input", [user], { email }, 400, []],
  ])("refuses %s without a session", async (_name, rows, body, status, failures) => {
    fake.rows = rows;
    const response = await loginRoute(post(body));
    expect(response.status).toBe(status);
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(fake.inserted).toHaveLength(0);
    expect(recorded()).toEqual(failures.map((userId) => ({ userId, eventType: "login_failure" })));
  });
});
