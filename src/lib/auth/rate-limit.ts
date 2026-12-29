// Server only: fixed window rate limit, counted in the database so all server instances share it.
import "server-only";

import { eq, lt, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { rateLimits } from "@/lib/db/schema";
import { hashToken } from "./tokens";

const MINUTE = 60;
export const LIMITS = {
  loginIp: { max: 20, seconds: 15 * MINUTE },
  // Keyed on the email and the address together, so wrong tries from elsewhere do not lock the owner out.
  loginEmail: { max: 5, seconds: 15 * MINUTE },
  // The backstop against guessing from many addresses.
  loginAccount: { max: 100, seconds: 15 * MINUTE },
  signupIp: { max: 5, seconds: 60 * MINUTE },
  resendIp: { max: 10, seconds: 60 * MINUTE },
  resendEmail: { max: 3, seconds: 60 * MINUTE },
  resetIp: { max: 20, seconds: 60 * MINUTE },
  resetEmail: { max: 5, seconds: 60 * MINUTE },
  resetConfirmIp: { max: 20, seconds: 60 * MINUTE },
  // Per user, so one account cannot fill the database.
  itemSave: { max: 100, seconds: 15 * MINUTE },
  auditEvent: { max: 300, seconds: 15 * MINUTE },
} as const;

type Rule = keyof typeof LIMITS;

const keyFor = (rule: Rule, value: string) => `${rule}:${hashToken(value)}`;

// Vercel sets this header itself. Elsewhere a client could forge it, so the per email limits matter too.
export const clientIp = (headers: Headers) =>
  headers.get("x-forwarded-for")?.split(",")[0].trim().slice(0, 64) || "unknown";

// Counts one request and says whether it is over the limit.
async function hit(rule: Rule, value: string) {
  const { max, seconds } = LIMITS[rule];
  const next = sql`now() + make_interval(secs => ${seconds})`;
  const over = sql`${rateLimits.resetAt} <= now()`;

  // One statement, so requests sent together cannot all read the same count.
  const [row] = await db
    .insert(rateLimits)
    .values({ key: keyFor(rule, value), count: 1, resetAt: next })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        count: sql`case when ${over} then 1 else ${rateLimits.count} + 1 end`,
        resetAt: sql`case when ${over} then ${next} else ${rateLimits.resetAt} end`,
      },
    })
    .returning({ count: rateLimits.count });

  // Old rows are removed now and then, so made up emails do not pile up.
  if (row.count === 1) await db.delete(rateLimits).where(lt(rateLimits.resetAt, sql`now() - interval '1 day'`));

  return row.count > max;
}

export const loginKey = (email: string, ip: string) => `${email} ${ip}`;

// A 429 reply, or null when the request may continue. Put the IP rule first: once it refuses,
// nothing more is counted, so one address cannot use up other people's email limits.
export async function rateLimit(...checks: [Rule, string][]) {
  for (const [rule, value] of checks) {
    if (await hit(rule, value)) {
      return Response.json(
        { error: "rate_limited" },
        { status: 429, headers: { "Retry-After": String(LIMITS[rule].seconds) } },
      );
    }
  }
  return null;
}

export async function clearLimit(rule: Rule, value: string) {
  await db.delete(rateLimits).where(eq(rateLimits.key, keyFor(rule, value)));
}
