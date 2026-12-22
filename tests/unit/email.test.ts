import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { sendEmail } = await import("@/lib/email/send");
const { createToken, hashToken } = await import("@/lib/auth/tokens");

const message = { to: "person@example.com", subject: "s", text: "http://localhost:5000/verify/secret-token" };

describe("tokens", () => {
  it("are 256 random bits, and only the hash is meant for storage", () => {
    const { token, tokenHash } = createToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(tokenHash).toBe(hashToken(token));
    expect(tokenHash).not.toContain(token);
    expect(createToken().token).not.toBe(token);
  });
});

describe("sendEmail", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("prints the message in development when there is no key", async () => {
    vi.stubEnv("EMAIL_API_KEY", "");
    vi.stubEnv("NODE_ENV", "development");
    const log = vi.spyOn(console, "info").mockImplementation(() => {});

    await sendEmail(message);
    expect(log.mock.calls[0][0]).toContain(message.text);
  });

  it("fails without printing the link in production when there is no key", async () => {
    vi.stubEnv("EMAIL_API_KEY", "");
    vi.stubEnv("NODE_ENV", "production");
    const log = vi.spyOn(console, "info").mockImplementation(() => {});

    await expect(sendEmail(message)).rejects.toThrow("EMAIL_API_KEY is not set.");
    expect(log).not.toHaveBeenCalled();
  });

  it("posts to Resend and fails on an error reply", async () => {
    vi.stubEnv("EMAIL_API_KEY", "test-key");
    const request = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", request);

    await sendEmail(message);
    const [url, init] = request.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers.Authorization).toBe("Bearer test-key");
    expect(JSON.parse(init.body)).toMatchObject(message);

    request.mockResolvedValue(new Response("{}", { status: 403 }));
    await expect(sendEmail(message)).rejects.toThrow("403");
  });
});
