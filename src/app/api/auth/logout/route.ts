import { NextRequest, NextResponse } from "next/server";
import { deleteSession, SESSION_COOKIE } from "@/lib/auth/session";

export const runtime = "nodejs";

// The cookie is SameSite=Strict, so another site cannot log the user out.
export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  try {
    if (token) await deleteSession(token);
  } catch {
    // The cookie is kept, so the user can try again and end the session on the server.
    console.error("Log out failed");
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }

  const response = NextResponse.json({});
  response.cookies.set({ name: SESSION_COOKIE, value: "", path: "/", maxAge: 0, httpOnly: true, secure: true, sameSite: "strict" });
  return response;
}
