import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { rateLimit } from "@/lib/auth/rate-limit";
import { findSession, SESSION_COOKIE } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { vaultItems } from "@/lib/db/schema";
import { readJson } from "@/lib/validation/request";
import { itemSchema } from "@/lib/validation/vault";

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

export async function PUT(request: NextRequest, { params }: RouteContext<"/api/vault/items/[id]">) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  try {
    // Read first: the session must still be live after the last byte of the body has arrived.
    const input = await readJson(request, itemSchema);
    const session = token ? await findSession(token) : null;
    if (!session) return NextResponse.json({ error: "no_session" }, { status: 401 });

    const id = z.uuid().safeParse((await params).id);
    if (!id.success) return notFound();
    if (!input) return NextResponse.json({ error: "invalid_input" }, { status: 400 });
    const limited = await rateLimit(["itemSave", session.userId]);
    if (limited) return limited;

    // The owner is part of the update itself, so no one can change another user's item.
    const updated = await db
      .update(vaultItems)
      .set({ encryptedPayload: input.encryptedPayload, iv: input.iv })
      .where(and(eq(vaultItems.id, id.data), eq(vaultItems.userId, session.userId)))
      .returning({ id: vaultItems.id });
    return updated.length ? NextResponse.json({ id: id.data }) : notFound();
  } catch {
    // Fixed message on purpose: database errors can quote the values that were sent.
    console.error("Vault save failed");
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

// A hard delete (docs/V1/DESIGN.md section 3). SameSite=Strict keeps other sites from asking for it.
export async function DELETE(request: NextRequest, { params }: RouteContext<"/api/vault/items/[id]">) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  try {
    const session = token ? await findSession(token) : null;
    if (!session) return NextResponse.json({ error: "no_session" }, { status: 401 });

    const id = z.uuid().safeParse((await params).id);
    if (!id.success) return notFound();

    const deleted = await db
      .delete(vaultItems)
      .where(and(eq(vaultItems.id, id.data), eq(vaultItems.userId, session.userId)))
      .returning({ id: vaultItems.id });
    return deleted.length ? NextResponse.json({}) : notFound();
  } catch {
    console.error("Vault delete failed");
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
