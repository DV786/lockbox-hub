import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { changeTimeout, findSession, refreshSession, SESSION_COOKIE } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { readJson } from "@/lib/validation/request";
import { settingsSchema } from "@/lib/validation/settings";

export const runtime = "nodejs";

const noSession = () => NextResponse.json({ error: "no_session" }, { status: 401 });

export async function PUT(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  try {
    const session = token ? await findSession(token) : null;
    if (!token || !session) return noSession();

    const input = await readJson(request, settingsSchema);
    if (!input) return NextResponse.json({ error: "invalid_input" }, { status: 400 });

    const { theme, sessionTimeout } = input;
    if (theme) await db.update(users).set({ theme }).where(eq(users.id, session.userId));
    if (sessionTimeout) await changeTimeout(session.userId, sessionTimeout);
    // Saving is activity: this session now ends one new timeout from now, and its cookie follows.
    const cookie = await refreshSession(token);
    if (!cookie) return noSession();
    const response = NextResponse.json({});
    response.cookies.set(cookie);
    return response;
  } catch {
    console.error("Settings save failed");
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
