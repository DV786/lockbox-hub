// Server only. Random link and session tokens: the database holds only their hashes.
import "server-only";

import { createHash, randomBytes } from "node:crypto";

// The token is 256 random bits, so a fast hash is enough (nothing to guess).
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export function createToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: hashToken(token) };
}
