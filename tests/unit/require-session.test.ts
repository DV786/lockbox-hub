import { beforeEach, describe, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => ({ token: undefined as string | undefined, find: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => fake.token && { value: fake.token } }) }));
// The real redirect also works by throwing.
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(to);
  },
}));
vi.mock("@/lib/auth/session", () => ({ SESSION_COOKIE: "session", findSession: fake.find }));

const { requireSession } = await import("@/lib/auth/require-session");

beforeEach(() => {
  vi.clearAllMocks();
  fake.token = "abc";
});

describe("requireSession", () => {
  it("returns a live session", async () => {
    fake.find.mockResolvedValue({ userId: "u" });
    await expect(requireSession()).resolves.toEqual({ userId: "u" });
    expect(fake.find).toHaveBeenCalledWith("abc");
  });

  it("redirects with a notice when the cookie has no live session", async () => {
    fake.find.mockResolvedValue(null);
    await expect(requireSession()).rejects.toThrow("/login?expired=1");
  });

  it("redirects plainly without a cookie, and asks the database nothing", async () => {
    fake.token = undefined;
    await expect(requireSession()).rejects.toThrow(/^\/login$/);
    expect(fake.find).not.toHaveBeenCalled();
  });
});
