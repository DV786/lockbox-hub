import { NextResponse } from "next/server";
import { authenticate } from "@/lib/auth/login";
import { createSession } from "@/lib/auth/session";
import { loginSchema } from "@/lib/validation/auth";
import { readJson } from "@/lib/validation/request";

export const runtime = "nodejs";

const fail = (error: "invalid_input" | "invalid_credentials" | "email_not_verified" | "server_error", status: number) =>
  Response.json({ error }, { status });

export async function POST(request: Request) {
  const input = await readJson(request, loginSchema);
  if (!input) return fail("invalid_input", 400);

  try {
    const user = await authenticate(input.email, input.authKey);
    if (!user) return fail("invalid_credentials", 401);
    // Checked after the key, so only someone who knows the password learns this.
    if (!user.emailVerifiedAt) return fail("email_not_verified", 403);

    const cookie = await createSession(user.id, user.sessionTimeout, request.headers);
    const response = NextResponse.json({ wrappedVaultKey: user.wrappedVaultKey.toString("base64") });
    response.cookies.set(cookie);
    return response;
  } catch {
    console.error("Log in failed");
    return fail("server_error", 500);
  }
}
