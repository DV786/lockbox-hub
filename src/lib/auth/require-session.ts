// Server only. Every signed-in page calls this before it reads or renders anything.
import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { findSession, SESSION_COOKIE } from "./session";

// Does not extend the session: only what the user does in the browser counts (docs/DESIGN.md 4.5).
export async function requireSession() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = token ? await findSession(token) : null;
  // With a cookie there was a session, so the login page says why it is gone.
  if (!session) redirect(token ? "/login?expired=1" : "/login");
  return session;
}
