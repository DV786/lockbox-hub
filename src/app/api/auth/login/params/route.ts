import { loginParams } from "@/lib/auth/login";
import { loginParamsSchema } from "@/lib/validation/auth";
import { readJson } from "@/lib/validation/request";

export const runtime = "nodejs";

// POST, so the email is not written to access logs as part of a URL.
export async function POST(request: Request) {
  const input = await readJson(request, loginParamsSchema);
  if (!input) return Response.json({ error: "invalid_input" }, { status: 400 });

  try {
    return Response.json(await loginParams(input.email));
  } catch {
    console.error("Log in parameters failed");
    return Response.json({ error: "server_error" }, { status: 500 });
  }
}
