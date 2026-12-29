import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { logEvent } from "@/lib/audit/log";
import { rateLimit } from "@/lib/auth/rate-limit";
import { findSession, SESSION_COOKIE } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { vaultItems } from "@/lib/db/schema";
import { auditSchema } from "@/lib/validation/audit";
import { readJson } from "@/lib/validation/request";

export const runtime = "nodejs";

// The browser decrypts, so only it knows when a password was shown or copied (docs/V1/DESIGN.md 4.4).
export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  try {
    const session = token ? await findSession(token) : null;
    if (!session) return NextResponse.json({ error: "no_session" }, { status: 401 });

    const input = await readJson(request, auditSchema);
    if (!input) return NextResponse.json({ error: "invalid_input" }, { status: 400 });

    // Only about your own items, so the log cannot be filled with made up ids.
    const [item] = await db
      .select({ id: vaultItems.id })
      .from(vaultItems)
      .where(and(eq(vaultItems.id, input.itemId), eq(vaultItems.userId, session.userId)));
    if (!item) return NextResponse.json({ error: "not_found" }, { status: 404 });

    const limited = await rateLimit(["auditEvent", session.userId]);
    if (limited) return limited;

    await logEvent({ userId: session.userId, ...input }, request.headers);
    return NextResponse.json({});
  } catch {
    console.error("Audit request failed");
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
