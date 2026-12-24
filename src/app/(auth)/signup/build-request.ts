// Browser only: turns the master password into what the server is allowed to see (docs/V1/DESIGN.md 4.2).
import "client-only";

import { createKeys } from "@/lib/crypto/new-keys";

export async function buildSignupRequest(email: string, password: string) {
  return { email, ...(await createKeys(password)) };
}
