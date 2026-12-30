import { NextRequest, NextResponse } from "next/server";
import { refreshSession, saveSettings } from "@/lib/auth/session";
import { noSession, withSession } from "@/lib/auth/with-session";
import { readJson } from "@/lib/validation/request";
import { settingsSchema } from "@/lib/validation/settings";

export const runtime = "nodejs";

export async function PUT(request: NextRequest) {
  const read = () => readJson(request, settingsSchema);

  return withSession(request, { failure: "Settings save failed", read }, async ({ session, token, input }) => {
    if (!input) return NextResponse.json({ error: "invalid_input" }, { status: 400 });

    await saveSettings(session.userId, input);
    // Saving is activity: this session now ends one new timeout from now, and its cookie follows.
    const refreshed = await refreshSession(token);
    if (!refreshed) return noSession();
    const response = NextResponse.json({});
    response.cookies.set(refreshed.cookie);
    return response;
  });
}
