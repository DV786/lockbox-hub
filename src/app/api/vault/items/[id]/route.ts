import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { findSession, SESSION_COOKIE } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { vaultItems } from "@/lib/db/schema";

export const runtime = "nodejs";

const notFound = () => NextResponse.json({ error: "not_found" }, { status: 404 });

export async function GET(request: NextRequest, { params }: RouteContext<"/api/vault/items/[id]">) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  try {
    const session = token ? await findSession(token) : null;
    if (!session) return NextResponse.json({ error: "no_session" }, { status: 401 });

    const id = z.uuid().safeParse((await params).id);
    if (!id.success) return notFound();

    const [row] = await db
      .select({ id: vaultItems.id, encryptedPayload: vaultItems.encryptedPayload, iv: vaultItems.iv })
      .from(vaultItems)
      // Both conditions: another user's item must look like one that does not exist.
      .where(and(eq(vaultItems.id, id.data), eq(vaultItems.userId, session.userId)));
    if (!row) return notFound();

    return NextResponse.json(
      { id: row.id, encryptedPayload: row.encryptedPayload.toString("base64"), iv: row.iv.toString("base64") },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    console.error("Vault item failed");
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
