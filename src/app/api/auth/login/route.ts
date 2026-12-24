import { after, NextResponse } from "next/server";
import { logEvent } from "@/lib/audit/log";
import { authenticate } from "@/lib/auth/login";
import { clearLimit, clientIp, rateLimit } from "@/lib/auth/rate-limit";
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
    const limited = await rateLimit(["loginIp", clientIp(request.headers)], ["loginEmail", input.email]);
    if (limited) return limited;

    const { userId, user } = await authenticate(input.email, input.authKey);
    // Saved after the reply, so it adds no time, whether or not the email has an account. Refusals by the
    // rate limit above are not recorded, so repeated tries cannot fill the log.
    const record = (eventType: "login_success" | "login_failure") =>
      after(() => logEvent({ userId, eventType }, request.headers));
    const refuse = (...reply: Parameters<typeof fail>) => {
      record("login_failure");
      return fail(...reply);
    };
    if (!user) return refuse("invalid_credentials", 401);
    // The right password: earlier mistakes no longer count against this email.
    await clearLimit("loginEmail", input.email);
    // Checked after the key, so only someone who knows the password learns this.
    if (!user.emailVerifiedAt) return refuse("email_not_verified", 403);

    const cookie = await createSession(user, request.headers);
    if (!cookie) return refuse("invalid_credentials", 401);
    record("login_success");
    const response = NextResponse.json({ wrappedVaultKey: user.wrappedVaultKey.toString("base64") });
    response.cookies.set(cookie);
    return response;
  } catch {
    console.error("Log in failed");
    return fail("server_error", 500);
  }
}
