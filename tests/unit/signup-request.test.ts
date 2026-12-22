import { describe, expect, it, vi } from "vitest";
import { signupSchema } from "@/lib/validation/auth";

vi.mock("client-only", () => ({}));

const { buildSignupRequest } = await import("@/app/(auth)/signup/build-request");
const { deriveMasterKey } = await import("@/lib/crypto/kdf");
const { splitMasterKey } = await import("@/lib/crypto/hkdf");
const { unwrapVaultKey } = await import("@/lib/crypto/vault-key");

describe("sign up request", () => {
  it("builds a request the server accepts, without the password, that the password can open", async () => {
    const password = "correct horse battery staple";
    const request = await buildSignupRequest("person@example.com", password);

    expect(Object.keys(request).sort()).toEqual(["authKey", "email", "kdfParams", "kdfSalt", "wrappedVaultKey"]);
    expect(JSON.stringify(request)).not.toContain(password);
    const data = signupSchema.parse(request);

    // What log in will do later: the same password gives the same auth key and opens the vault key.
    const master = await deriveMasterKey(password, data.kdfSalt, data.kdfParams);
    const { authKey, wrapKey } = await splitMasterKey(master);
    expect(Buffer.from(authKey)).toEqual(data.authKey);
    await expect(unwrapVaultKey(wrapKey, data.wrappedVaultKey)).resolves.toBeDefined();
  }, 30_000);
});
