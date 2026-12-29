import { NextRequest, NextResponse } from "next/server";
import { findSession, refreshSession, saveSettings, SESSION_COOKIE } from "@/lib/auth/session";
import { readJson } from "@/lib/validation/request";
import { settingsSchema } from "@/lib/validation/settings";

export const runtime = "nodejs";

const noSession = () => NextResponse.json({ error: "no_session" }, { status: 401 });

export async function PUT(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  try {
    // Read first: the session must still be live after the last byte of the body has arrived.
    const input = await readJson(request, settingsSchema);
    const session = token ? await findSession(token) : null;
    if (!token || !session) return noSession();

    if (!input) return NextResponse.json({ error: "invalid_input" }, { status: 400 });

    await saveSettings(session.userId, input);
    // Saving is activity: this session now ends one new timeout from now, and its cookie follows.
    const refreshed = await refreshSession(token);
    if (!refreshed) return noSession();
    const response = NextResponse.json({});
    response.cookies.set(refreshed.cookie);
    return response;
  } catch {
    console.error("Settings save failed");
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
