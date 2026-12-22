import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const smtp = vi.hoisted(() => {
  const sendMail = vi.fn(async () => {});
  return { sendMail, createTransport: vi.fn(() => ({ sendMail })) };
});
vi.mock("server-only", () => ({}));
vi.mock("nodemailer", () => ({ createTransport: smtp.createTransport }));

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
  beforeEach(() => {
    vi.stubEnv("GMAIL_USER", "");
    vi.stubEnv("GMAIL_APP_PASSWORD", "");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  it("prints the message in development when Gmail is not set up", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const log = vi.spyOn(console, "info").mockImplementation(() => {});

    await sendEmail(message);
    expect(log.mock.calls[0][0]).toContain(message.text);
    expect(smtp.createTransport).not.toHaveBeenCalled();
  });

  it("fails without printing the link in production when Gmail is not set up", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("GMAIL_USER", "sender@example.com");
    const log = vi.spyOn(console, "info").mockImplementation(() => {});

    await expect(sendEmail(message)).rejects.toThrow("not set");
    expect(log).not.toHaveBeenCalled();
    expect(smtp.createTransport).not.toHaveBeenCalled();
  });

  it("sends through Gmail over TLS, and passes a failure on", async () => {
    vi.stubEnv("GMAIL_USER", "sender@example.com");
    vi.stubEnv("GMAIL_APP_PASSWORD", "abcd efgh ijkl mnop");

    await sendEmail(message);
    expect(smtp.createTransport).toHaveBeenCalledWith(
      expect.objectContaining({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: { user: "sender@example.com", pass: "abcdefghijklmnop" },
      }),
    );
    expect(smtp.sendMail).toHaveBeenCalledWith({
      from: { name: "Lockbox Hub", address: "sender@example.com" },
      ...message,
    });

    smtp.sendMail.mockRejectedValueOnce(new Error("Invalid login"));
    await expect(sendEmail(message)).rejects.toThrow("Invalid login");
  });
});
