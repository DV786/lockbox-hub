// Server-side checks for the auth routes. Byte values travel as base64.
import { z } from "zod";
import { MAX_KDF_PARAMS, MIN_KDF_PARAMS, SALT_BYTES } from "@/lib/crypto/config";
import { EMAIL_PATTERN } from "./email";

const bytes = (length: number) =>
  z
    .base64()
    // Cap the text first, so a huge string is never decoded.
    .max(Math.ceil(length / 3) * 4)
    .transform((value) => Buffer.from(value, "base64"))
    .refine((value) => value.length === length);

const setting = (key: keyof typeof MIN_KDF_PARAMS) =>
  z.number().int().min(MIN_KDF_PARAMS[key]).max(MAX_KDF_PARAMS[key]);

const email = z
  .string()
  .trim()
  .toLowerCase()
  // Abort: the pattern backtracks quadratically, so it must not run on a longer value.
  .max(254, { abort: true })
  .regex(new RegExp(`^(?:${EMAIL_PATTERN})$`));

export const resendSchema = z.strictObject({ email });
export const resetRequestSchema = z.strictObject({ email });
export const loginParamsSchema = z.strictObject({ email });
export const loginSchema = z.strictObject({ email, authKey: bytes(32) });

// A base64url token of 32 bytes.
export const verifySchema = z.strictObject({ token: z.string().regex(/^[A-Za-z0-9_-]{43}$/) });

// strictObject: an unexpected field (such as a master password sent by mistake) is an error.
export const signupSchema = z.strictObject({
  email,
  kdfSalt: bytes(SALT_BYTES),
  kdfParams: z.strictObject({
    memoryKiB: setting("memoryKiB"),
    iterations: setting("iterations"),
    parallelism: setting("parallelism"),
  }),
  authKey: bytes(32),
  // 12-byte IV, 32-byte key, 16-byte tag (docs/V1/DESIGN.md section 3).
  wrappedVaultKey: bytes(60),
});

// The same new key material as sign up, for the account the token belongs to.
export const resetConfirmSchema = signupSchema.omit({ email: true }).extend({ token: verifySchema.shape.token });
