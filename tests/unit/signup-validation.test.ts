import { describe, expect, it } from "vitest";
import { DEFAULT_KDF_PARAMS } from "@/lib/crypto/config";
import { signupSchema } from "@/lib/validation/auth";

const base64 = (length: number) => Buffer.alloc(length, 7).toString("base64");

const valid = {
  email: "person@example.com",
  kdfSalt: base64(16),
  kdfParams: DEFAULT_KDF_PARAMS,
  authKey: base64(32),
  wrappedVaultKey: base64(60),
};

describe("sign up validation", () => {
  it("accepts what the browser helpers produce and decodes the bytes", () => {
    const data = signupSchema.parse(valid);
    expect(data.kdfSalt).toHaveLength(16);
    expect(data.authKey).toHaveLength(32);
    expect(data.wrappedVaultKey).toHaveLength(60);
  });

  it("trims and lowercases the email", () => {
    expect(signupSchema.parse({ ...valid, email: "  Person@Example.COM " }).email).toBe("person@example.com");
  });

  it.each([
    ["a bad email", { email: "person" }],
    ["a long email", { email: `${"a".repeat(250)}@example.com` }],
    ["a short salt", { kdfSalt: base64(15) }],
    ["a short auth key", { authKey: base64(31) }],
    ["a long auth key", { authKey: base64(33) }],
    ["a wrong size wrapped key", { wrappedVaultKey: base64(59) }],
    ["text that is not base64", { authKey: "not base64!" }],
    ["weak settings", { kdfParams: { ...DEFAULT_KDF_PARAMS, memoryKiB: 1024 } }],
    ["huge settings", { kdfParams: { ...DEFAULT_KDF_PARAMS, iterations: 1000 } }],
    ["fractional settings", { kdfParams: { ...DEFAULT_KDF_PARAMS, iterations: 2.5 } }],
    ["a master password field", { masterPassword: "hunter2" }],
  ])("rejects %s", (_name, change) => {
    expect(signupSchema.safeParse({ ...valid, ...change }).success).toBe(false);
  });
});
