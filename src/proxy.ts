// Next.js 16 name for middleware. Runs before every matched request (Node.js runtime).
// Sets the security headers from docs/V1/DESIGN.md section 4.7, with a per-request CSP nonce.
// Also sends visitors without a session cookie away from signed-in pages. That is only a first check: each page
// verifies the session itself (src/lib/auth/require-session.ts).
import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/cookie";

const SIGNED_IN_PATHS = ["/vault", "/settings", "/activity"];

export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV === "development";

  // Only scripts that carry this request's nonce can run, so an injected script is blocked.
  // 'wasm-unsafe-eval' lets the Argon2id WebAssembly compile; it does not allow JavaScript eval.
  // 'unsafe-eval' is needed in development only (React debugging). upgrade-insecure-requests is
  // production only, because plain http://localhost must keep working.
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'wasm-unsafe-eval'${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' ${isDev ? "'unsafe-inline'" : `'nonce-${nonce}'`}`,
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");

  // Next.js reads the nonce from the request's CSP header and applies it to its own scripts.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const { pathname } = request.nextUrl;
  const signedOut =
    SIGNED_IN_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`)) &&
    !request.cookies.has(SESSION_COOKIE);

  const response = signedOut
    ? NextResponse.redirect(new URL("/login", request.url))
    : NextResponse.next({ request: { headers: requestHeaders } });

  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains");
  response.headers.set("X-Frame-Options", "DENY");
  // Reset and verify links carry a token in the URL, so never send a referrer.
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("X-Content-Type-Options", "nosniff");

  return response;
}

export const config = {
  // Everything except static build files. API routes are included (they get the same headers).
  // Prefetch requests are NOT skipped: a client can set those headers, and the response would
  // then have no security headers at all.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
