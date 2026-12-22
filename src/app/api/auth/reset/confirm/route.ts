import { confirmReset } from "@/lib/auth/password-reset";
import { clearLimit, clientIp, rateLimit } from "@/lib/auth/rate-limit";
import { resetConfirmSchema } from "@/lib/validation/auth";
import { readJson } from "@/lib/validation/request";

// Argon2 and the database driver need Node, not the Edge runtime.
export const runtime = "nodejs";

const fail = (error: "invalid_input" | "invalid_token" | "server_error", status: number) =>
  Response.json({ error }, { status });

export async function POST(request: Request) {
  const input = await readJson(request, resetConfirmSchema);
  if (!input) return fail("invalid_input", 400);
  const { token, ...keys } = input;

  try {
    const limited = await rateLimit(["resetConfirmIp", clientIp(request.headers)]);
    if (limited) return limited;

    const email = await confirmReset(token, keys);
    if (!email) return fail("invalid_token", 400);
    // The reset is done, so a failure here must not be reported as a failed reset.
    await clearLimit("loginEmail", email).catch(() => console.error("Log in limit was not cleared"));
    return Response.json({});
  } catch {
    // Fixed message on purpose: database errors can quote the values that were sent.
    console.error("Reset failed");
    return fail("server_error", 500);
  }
}
