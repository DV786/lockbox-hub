import { hashAuthKey } from "@/lib/auth/password-hash";
import { db } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { signupSchema } from "@/lib/validation/auth";

// Argon2 and the database driver need Node, not the Edge runtime.
export const runtime = "nodejs";

// Replies carry a code, not text: the page owns the copy (docs/UI_DESIGN.md 4.1).
const fail = (error: "invalid_input" | "account_unavailable" | "server_error", status: number) =>
  Response.json({ error }, { status });

export async function POST(request: Request) {
  // A form on another site cannot send this content type without a CORS preflight.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return fail("invalid_input", 400);

  const input = signupSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return fail("invalid_input", 400);
  const { email, kdfSalt, kdfParams, authKey, wrappedVaultKey } = input.data;

  try {
    // One statement, so two sign ups with the same email cannot both succeed. The hash is made
    // before we know if the email is free, so both answers take about as long.
    const created = await db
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

    if (created.length === 0) return fail("account_unavailable", 409);
    return Response.json({}, { status: 201 });
  } catch {
    // Fixed message on purpose: database errors can quote the values that were sent.
    console.error("Sign up failed");
    return fail("server_error", 500);
  }
}
