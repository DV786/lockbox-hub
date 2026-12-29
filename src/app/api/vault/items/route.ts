import { asc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/auth/rate-limit";
import { findSession, SESSION_COOKIE } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { users, vaultItems } from "@/lib/db/schema";
import { readJson } from "@/lib/validation/request";
import { itemSchema, MAX_ITEMS } from "@/lib/validation/vault";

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

// SameSite=Strict and the JSON content type keep other sites from adding items.
export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  try {
    // Read first: the session must still be live after the last byte of the body has arrived.
    const input = await readJson(request, itemSchema);
    const session = token ? await findSession(token) : null;
    if (!session) return NextResponse.json({ error: "no_session" }, { status: 401 });
    if (!input) return NextResponse.json({ error: "invalid_input" }, { status: 400 });

    const limited = await rateLimit(["itemSave", session.userId]);
    if (limited) return limited;

    const item = await db.transaction(async (tx) => {
      // The lock makes saves of one user take turns, so two cannot both pass the count.
      await tx.select({ id: users.id }).from(users).where(eq(users.id, session.userId)).for("no key update");
      if ((await tx.$count(vaultItems, eq(vaultItems.userId, session.userId))) >= MAX_ITEMS) return null;

      const [row] = await tx
        .insert(vaultItems)
        .values({ userId: session.userId, encryptedPayload: input.encryptedPayload, iv: input.iv })
        .returning({ id: vaultItems.id });
      return row;
    });
    if (!item) return NextResponse.json({ error: "vault_full" }, { status: 409 });
    return NextResponse.json({ id: item.id }, { status: 201 });
  } catch {
    // Fixed message on purpose: database errors can quote the values that were sent.
    console.error("Vault save failed");
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
