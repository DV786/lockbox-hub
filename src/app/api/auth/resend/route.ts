import { after } from "next/server";
import { resendVerification } from "@/lib/auth/verification";
import { resendSchema } from "@/lib/validation/auth";
import { readJson } from "@/lib/validation/request";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const input = await readJson(request, resendSchema);
  if (!input) return Response.json({ error: "invalid_input" }, { status: 400 });

  // The lookup and the send run after the reply, so neither the reply nor its timing
  // tells whether the email has an account.
  after(() => resendVerification(input.email).catch(() => console.error("Verification email failed")));
  return Response.json({});
}
