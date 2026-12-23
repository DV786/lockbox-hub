import { after } from "next/server";
import { requestReset } from "@/lib/auth/password-reset";
import { clientIp, rateLimit } from "@/lib/auth/rate-limit";
import { resetRequestSchema } from "@/lib/validation/auth";
import { readJson } from "@/lib/validation/request";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const input = await readJson(request, resetRequestSchema);
  if (!input) return Response.json({ error: "invalid_input" }, { status: 400 });

  try {
    // Counted for any email, so a refusal says nothing about whether it has an account.
    const limited = await rateLimit(["resetIp", clientIp(request.headers)], ["resetEmail", input.email]);
    if (limited) return limited;
  } catch {
    console.error("Reset limit check failed");
    return Response.json({ error: "server_error" }, { status: 500 });
  }

  // The lookup and the send run after the reply, so neither the reply nor its timing
  // tells whether the email has an account.
  after(() => requestReset(input.email).catch(() => console.error("Reset email failed")));
  return Response.json({});
}
