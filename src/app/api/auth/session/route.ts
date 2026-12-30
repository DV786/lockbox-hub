import { NextRequest, NextResponse } from "next/server";
import { findSession, refreshSession, SESSION_COOKIE, sessionCookie } from "@/lib/auth/session";

export const runtime = "nodejs";

function ended() {
  const response = NextResponse.json({ error: "no_session" }, { status: 401 });
  response.cookies.set(sessionCookie("", 0));
  return response;
}

function failed() {
  console.error("Session check failed");
  return NextResponse.json({ error: "server_error" }, { status: 500 });
}

// How long is left. Asking does not extend the session, so an idle tab can ask safely.
export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  try {
    const session = token ? await findSession(token) : null;
    if (!session) return ended();
    const expiresIn = Math.ceil((session.expiresAt.getTime() - Date.now()) / 1000);
    // The id is no secret. It lets a tab see that the cookie now names another session.
    return NextResponse.json({ expiresIn, sessionId: session.id });
  } catch {
    return failed();
  }
}

// The user did something: extend the session.
export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  try {
    const refreshed = token ? await refreshSession(token) : null;
    if (!refreshed) return ended();
    const { sessionId, cookie } = refreshed;
    const response = NextResponse.json({ expiresIn: cookie.maxAge, sessionId });
    response.cookies.set(cookie);
    return response;
  } catch {
    return failed();
  }
}
