// Server-side checks for the vault routes. The server cannot read an item, so it checks shape and size.
import { z } from "zod";

// Room for the longest login the form allows.
const MAX_PAYLOAD_BYTES = 32 * 1024;
// AES-GCM adds a 16-byte tag, so anything this short is not an encrypted item.
const TAG_BYTES = 16;

const bytes = (min: number, max: number) =>
  z
    .base64()
    // Cap the text first, so a huge string is never decoded.
    .max(Math.ceil(max / 3) * 4)
    .transform((value) => Buffer.from(value, "base64"))
    .refine((value) => value.length >= min && value.length <= max);

export const itemSchema = z.strictObject({
  encryptedPayload: bytes(TAG_BYTES + 1, MAX_PAYLOAD_BYTES),
  iv: bytes(12, 12),
});

// The most logins one account can hold.
export const MAX_ITEMS = 1000;
