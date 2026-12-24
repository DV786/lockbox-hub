import { after } from "next/server";
import { hashAuthKey } from "@/lib/auth/password-hash";
import { clientIp, rateLimit } from "@/lib/auth/rate-limit";
import { sendVerification } from "@/lib/auth/verification";
import { db } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { signupSchema } from "@/lib/validation/auth";
import { readJson } from "@/lib/validation/request";

// Argon2 and the database driver need Node, not the Edge runtime.
export const runtime = "nodejs";

// Replies carry a code, not text: the page owns the copy (docs/V1/UI_DESIGN.md 4.1).
const fail = (error: "invalid_input" | "account_unavailable" | "server_error", status: number) =>
  Response.json({ error }, { status });

export async function POST(request: Request) {
  const input = await readJson(request, signupSchema);
  if (!input) return fail("invalid_input", 400);
  const { email, kdfSalt, kdfParams, authKey, wrappedVaultKey } = input;

  try {
    // Before the hashing below, which is the costly part.
    const limited = await rateLimit(["signupIp", clientIp(request.headers)]);
    if (limited) return limited;

    // One statement, so two sign ups with the same email cannot both succeed. The hash is made
    // before we know if the email is free, so both answers take about as long.
    const [created] = await db
      .insert(users)
      .values({
        email,
        kdfSalt,
        kdfParams: JSON.stringify(kdfParams),
        authHash: await hashAuthKey(authKey),
        wrappedVaultKey,
      })
      .onConflictDoNothing({ target: users.email })
      .returning({ id: users.id });

    if (!created) return fail("account_unavailable", 409);

    // The account exists now, so a failed send must not fail the sign up: the user can resend.
    after(() => sendVerification(created.id, email).catch(() => console.error("Verification email failed")));
    return Response.json({}, { status: 201 });
  } catch {
    // Fixed message on purpose: database errors can quote the values that were sent.
    console.error("Sign up failed");
    return fail("server_error", 500);
  }
}
