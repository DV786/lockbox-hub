import { describe, expect, it, vi } from "vitest";

vi.mock("client-only", () => ({}));
const { isWebAddress, sealLogin } = await import("@/lib/vault/login");
const { openItems } = await import("@/lib/vault/open-items");

describe("isWebAddress", () => {
  it.each(["https://example.com", "http://localhost:3000/a?b=1"])("accepts %s", (url) => {
    expect(isWebAddress(url)).toBe(true);
  });

  it.each(["example.com", "javascript:alert(1)", "data:text/html,x", "ftp://example.com", "https://"])(
    "refuses %s",
    (url) => expect(isWebAddress(url)).toBe(false),
  );
});

describe("sealLogin", () => {
  it("produces what the list can open, even for a long login", async () => {
    const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    const login = { name: "Bank ✓", url: "https://bank.example", username: "u", password: "p".repeat(20_000) };
    const sealed = await sealLogin(key, login);

    expect(await openItems(key, [{ id: "1", ...sealed }])).toEqual([{ id: "1", name: login.name, url: login.url }]);
  });
});

describe("isWebAddress without //", () => {
  // The browser would treat these as paths inside the app.
  it.each(["https:example.com", "https:/example.com", "http:foo"])("refuses %s", (url) =>
    expect(isWebAddress(url)).toBe(false),
  );
});
