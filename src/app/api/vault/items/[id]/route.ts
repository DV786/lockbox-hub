import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { rateLimit } from "@/lib/auth/rate-limit";
import { withSession } from "@/lib/auth/with-session";
import { db } from "@/lib/db/client";
import { vaultItems } from "@/lib/db/schema";
import { readJson } from "@/lib/validation/request";
import { itemSchema } from "@/lib/validation/vault";

export const runtime = "nodejs";

const notFound = () => NextResponse.json({ error: "not_found" }, { status: 404 });

export async function GET(request: NextRequest, { params }: RouteContext<"/api/vault/items/[id]">) {
  return withSession(request, { failure: "Vault item failed" }, async ({ session }) => {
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
  });
}

export async function PUT(request: NextRequest, { params }: RouteContext<"/api/vault/items/[id]">) {
  const read = () => readJson(request, itemSchema);

  return withSession(request, { failure: "Vault save failed", read }, async ({ session, input }) => {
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
  });
}

// A hard delete (docs/V1/DESIGN.md section 3). SameSite=Strict keeps other sites from asking for it.
export async function DELETE(request: NextRequest, { params }: RouteContext<"/api/vault/items/[id]">) {
  return withSession(request, { failure: "Vault delete failed" }, async ({ session }) => {
    const id = z.uuid().safeParse((await params).id);
    if (!id.success) return notFound();

    const deleted = await db
      .delete(vaultItems)
      .where(and(eq(vaultItems.id, id.data), eq(vaultItems.userId, session.userId)))
      .returning({ id: vaultItems.id });
    return deleted.length ? NextResponse.json({}) : notFound();
  });
}
