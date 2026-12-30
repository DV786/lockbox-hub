// Server only: what every API route that needs a session does around its own work.
import "server-only";

import { NextRequest, NextResponse } from "next/server";
import { findSession, SESSION_COOKIE } from "./session";

type Session = NonNullable<Awaited<ReturnType<typeof findSession>>>;

export const noSession = () => NextResponse.json({ error: "no_session" }, { status: 401 });

export async function withSession<Input = undefined>(
  request: NextRequest,
  // failure: the whole log line. Fixed on purpose, because database errors can quote the values that were sent.
  // read: runs before the session is looked up, so the session is still live after the last byte of a body arrived.
  { failure, read }: { failure: string; read?: () => Promise<Input> },
  handle: (context: { session: Session; token: string; input: Input }) => Promise<Response>,
) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  try {
    const input = (await read?.()) as Input;
    const session = token ? await findSession(token) : null;
    if (!token || !session) return noSession();
    return await handle({ session, token, input });
  } catch {
    console.error(failure);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
