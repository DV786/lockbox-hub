import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => ({ remove: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("client-only", () => ({}));
vi.mock("@/lib/db/client", () => ({ db: { delete: () => ({ where: fake.remove }) } }));

const { POST } = await import("@/app/api/auth/logout/route");
const { logOut } = await import("@/components/log-out");
const { getVaultKey, setVaultKey } = await import("@/lib/crypto/key-store");

const request = (cookie?: string) =>
  new NextRequest("http://localhost/api/auth/logout", { method: "POST", headers: cookie ? { cookie } : {} });

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe("POST /api/auth/logout", () => {
  it("deletes the session and the cookie", async () => {
    const response = await POST(request("session=abc"));
    expect(response.status).toBe(200);
    expect(fake.remove).toHaveBeenCalledOnce();
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
  });

  it("answers 200 without a cookie and asks the database nothing", async () => {
    expect((await POST(request())).status).toBe(200);
    expect(fake.remove).not.toHaveBeenCalled();
  });

  it("keeps the cookie when the session could not be deleted", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    fake.remove.mockRejectedValueOnce(new Error("abc"));
    const response = await POST(request("session=abc"));
    expect(response.status).toBe(500);
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(log.mock.calls).toEqual([["Log out failed"]]);
    log.mockRestore();
  });
});

describe("logOut", () => {
  it.each([
    ["the server agrees", () => Promise.resolve(new Response("{}")), true],
    ["the server fails", () => Promise.resolve(new Response("{}", { status: 500 })), false],
    ["there is no network", () => Promise.reject(new Error("offline")), false],
  ])("clears the vault key when %s", async (_name, reply, result) => {
    setVaultKey({} as CryptoKey);
    vi.stubGlobal("fetch", vi.fn(reply));
    expect(await logOut()).toBe(result);
    expect(getVaultKey()).toBeNull();
  });
});
