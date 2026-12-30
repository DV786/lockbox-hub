import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { browserName } from "@/lib/audit/browser-name";
import { requireSession } from "@/lib/auth/require-session";
import { db } from "@/lib/db/client";
import { auditLogs } from "@/lib/db/schema";
import { LocalTime } from "./local-time";
import { cardClass, pagePadding, pageWidth } from "@/components/classes";

export const metadata: Metadata = { title: "Activity - Lockbox Hub" };

// Copy: docs/V1/UI_DESIGN.md 4.11.
const LABELS = {
  login_success: "Logged in",
  login_failure: "Failed login attempt",
  password_viewed: "Password viewed",
  password_copied: "Password copied",
} as const;

const SHOWN = 100;

// A Server Component: events are not encrypted, so they are read here and no API or client fetch is needed.
export default async function ActivityPage() {
  const { userId } = await requireSession();

  const rows = await db
    .select({
      id: auditLogs.id,
      eventType: auditLogs.eventType,
      ipAddress: auditLogs.ipAddress,
      userAgent: auditLogs.userAgent,
      createdAt: auditLogs.createdAt,
    })
    .from(auditLogs)
    // The user comes from the session only.
    .where(eq(auditLogs.userId, userId))
    .orderBy(desc(auditLogs.createdAt))
    .limit(SHOWN);

  const events = rows.map((row) => ({
    id: row.id,
    label: LABELS[row.eventType],
    time: row.createdAt.toISOString(),
    device: [browserName(row.userAgent), row.ipAddress !== "unknown" && row.ipAddress].filter(Boolean).join(", "),
  }));

  return (
    <main className={`${pageWidth} flex flex-1 flex-col gap-4 ${pagePadding}`}>
      <h1 className="text-2xl font-medium">Activity</h1>
      <p className="text-text-muted">These events are recorded for your account.</p>
      {events.length === 0 ? (
        <p className="py-8 text-center">No activity yet.</p>
      ) : (
        <>
          {/* Cards on a phone, a table from 640px. Only one of the two is ever displayed. */}
          <ul className="flex flex-col gap-3 sm:hidden">
            {events.map((event) => (
              <li key={event.id} className="rounded-lg border border-border bg-surface p-3 shadow-card">
                <p className="font-medium">{event.label}</p>
                <p className="text-sm text-text-muted">
                  <LocalTime iso={event.time} />
                </p>
                <p className="text-sm break-all text-text-muted">{event.device}</p>
              </li>
            ))}
          </ul>
          <div className={`${cardClass} hidden sm:block`}>
          <table className="w-full text-left tabular-nums">
            <thead>
              <tr className="border-b border-border text-sm text-text-muted">
                <th scope="col" className="px-5 py-3 font-medium">
                  Event
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Time
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Device
                </th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id} className="border-b border-border last:border-0">
                  <td className="px-5 py-3">{event.label}</td>
                  <td className="px-5 py-3">
                    <LocalTime iso={event.time} />
                  </td>
                  <td className="px-5 py-3 break-all">{event.device}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </>
      )}
    </main>
  );
}
