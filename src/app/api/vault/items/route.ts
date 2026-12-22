import { asc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { findSession, SESSION_COOKIE } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { vaultItems } from "@/lib/db/schema";

export const runtime = "nodejs";

// The items are encrypted, so the browser does the reading and sorting.
export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  try {
    const session = token ? await findSession(token) : null;
    if (!session) return NextResponse.json({ error: "no_session" }, { status: 401 });

    const rows = await db
      .select({
        id: vaultItems.id,
        encryptedPayload: vaultItems.encryptedPayload,
        iv: vaultItems.iv,
        version: vaultItems.version,
      })
      .from(vaultItems)
      // The user comes from the session only, never from the request.
      .where(eq(vaultItems.userId, session.userId))
      .orderBy(asc(vaultItems.createdAt), asc(vaultItems.id));

    const items = rows.map((row) => ({
      ...row,
      encryptedPayload: row.encryptedPayload.toString("base64"),
      iv: row.iv.toString("base64"),
    }));
    return NextResponse.json({ items }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    console.error("Vault list failed");
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
