import { verifyEmail } from "@/lib/auth/verification";
import { verifySchema } from "@/lib/validation/auth";
import { readJson } from "@/lib/validation/request";

export const runtime = "nodejs";

// POST, not GET: a mail scanner that only opens the link must not use up the token.
export async function POST(request: Request) {
  const input = await readJson(request, verifySchema);
  if (!input) return Response.json({ error: "invalid_token" }, { status: 400 });

  try {
    if (!(await verifyEmail(input.token))) return Response.json({ error: "invalid_token" }, { status: 400 });
    return Response.json({});
  } catch {
    console.error("Email verification failed");
    return Response.json({ error: "server_error" }, { status: 500 });
  }
}
