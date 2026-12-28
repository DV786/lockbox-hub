import { describe, expect, it } from "vitest";
import { resendSchema } from "@/lib/validation/auth";
import { EMAIL_PATTERN } from "@/lib/validation/email";

const accepts = (email: string) => resendSchema.safeParse({ email }).success;
// Browsers compile a pattern attribute with the "v" flag, and ignore it if it does not compile.
const fieldAccepts = (email: string) => new RegExp(`^(?:${EMAIL_PATTERN})$`, "v").test(email);

describe("email rule", () => {
  it.each(["a@example.com", "a+b@example.com", "o'neil@example.com", "a&b@example.com", "x=y@sub.example.co"])(
    "is accepted by both the field and the server: %s",
    (email) => {
      expect(fieldAccepts(email)).toBe(true);
      expect(accepts(email)).toBe(true);
    },
  );

  it.each([
    "a@example",
    "a b@example.com",
    "a@b@example.com",
    "a,b@example.com",
    "name<a@example.com>",
    "a;b@example.com",
    '"a"@example.com',
  ])("is refused by both: %s", (email) => {
    expect(fieldAccepts(email)).toBe(false);
    expect(accepts(email)).toBe(false);
  });

  it("still trims, lowercases and limits the length", () => {
    expect(resendSchema.parse({ email: " A@Example.COM " }).email).toBe("a@example.com");
    expect(accepts(`${"a".repeat(250)}@b.co`)).toBe(false);
  });

  // The pattern backtracks quadratically, so it must never see a value over the limit.
  it("stops at the length limit, before the pattern runs", () => {
    const result = resendSchema.safeParse({ email: `a@${".".repeat(1000)}@` });
    expect(result.error?.issues.map((issue) => issue.code)).toEqual(["too_big"]);
  });
});
