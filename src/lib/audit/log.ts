// Server only: the audit log writer (docs/V1/DESIGN.md, audit_logs). Events never carry a password or item value.
import "server-only";

import { requestDevice } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { auditLogs } from "@/lib/db/schema";

type AuditEvent = {
  // Null for a failed log in with an unknown email.
  userId: string | null;
  eventType: typeof auditLogs.$inferInsert.eventType;
  itemId?: string;
};

// Never throws: a log in or a view must not fail because its event could not be saved.
export async function logEvent({ userId, eventType, itemId }: AuditEvent, headers: Headers) {
  try {
    // Fields are named one by one, so nothing else a caller passes along can reach the table.
    await db.insert(auditLogs).values({ userId, eventType, itemId, ...requestDevice(headers) });
  } catch {
    // Fixed message on purpose: database errors can quote the values that were sent.
    console.error("Audit event was not saved");
  }
}
