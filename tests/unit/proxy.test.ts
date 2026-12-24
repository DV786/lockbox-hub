import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { config, proxy } from "@/proxy";

const run = () => proxy(new NextRequest("http://localhost:5000/"));
const csp = (res: Response) => res.headers.get("Content-Security-Policy") ?? "";
const nonceOf = (res: Response) => /'nonce-([^']+)'/.exec(csp(res))?.[1];

describe("proxy route protection", () => {
  const visit = (path: string, cookie?: string) =>
    proxy(new NextRequest(`http://localhost:5000${path}`, { headers: cookie ? { cookie } : {} }));

  it.each(["/vault", "/vault/new", "/settings", "/activity"])("sends %s without a cookie to log in", (path) => {
    const res = visit(path);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:5000/login");
    expect(res.headers.get("X-Frame-Options")).toBe("DENY");
    expect(csp(res)).toBeTruthy();
  });

  it.each(["/", "/login", "/signup", "/vaults", "/api/auth/session"])("leaves %s alone", (path) => {
    expect(visit(path).headers.get("location")).toBeNull();
  });

  it("lets a cookie through for the page to check", () => {
    expect(visit("/vault", "session=abc").headers.get("location")).toBeNull();
  });
});

describe("proxy security headers (docs/V1/DESIGN.md section 4.7)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("sets the five required headers", () => {
    const res = run();
    expect(res.headers.get("Content-Security-Policy")).toBeTruthy();
    expect(res.headers.get("Strict-Transport-Security")).toContain("max-age=");
    expect(res.headers.get("X-Frame-Options")).toBe("DENY");
    expect(res.headers.get("Referrer-Policy")).toBe("no-referrer");
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
  });

  it("uses a fresh nonce on every request", () => {
    const a = nonceOf(run());
    const b = nonceOf(run());
    expect(a).toBeTruthy();
    expect(a).not.toBe(b);
  });

  it("passes the same nonce to Next.js in the request headers", () => {
    const res = run();
    // NextResponse.next({ request: { headers } }) exposes the overridden request headers like this.
    const forwarded = res.headers.get("x-middleware-request-x-nonce");
    expect(forwarded).toBe(nonceOf(res));
    expect(res.headers.get("x-middleware-request-content-security-policy")).toBe(csp(res));
  });

  it("production CSP is strict: no unsafe-inline, no unsafe-eval, upgrades insecure requests", () => {
    vi.stubEnv("NODE_ENV", "production");
    const policy = csp(run());
    expect(policy).not.toContain("unsafe-inline");
    // The quoted form: 'wasm-unsafe-eval' is allowed (Argon2id), JavaScript 'unsafe-eval' is not.
    expect(policy).not.toContain("'unsafe-eval'");
    expect(policy).toContain("'wasm-unsafe-eval'");
    expect(policy).toContain("upgrade-insecure-requests");
    expect(policy).toContain("script-src 'self' 'nonce-");
    expect(policy).toContain("'strict-dynamic'");
  });

  it("blocks framing, plugins and base-tag tricks", () => {
    const policy = csp(run());
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("base-uri 'self'");
    expect(policy).toContain("form-action 'self'");
    expect(policy).toContain("default-src 'self'");
  });

  it("development CSP only adds unsafe-eval and unsafe-inline styles, and does not force https", () => {
    vi.stubEnv("NODE_ENV", "development");
    const policy = csp(run());
    expect(policy).toContain("'unsafe-eval'");
    expect(policy).not.toContain("upgrade-insecure-requests");
  });

  it("the matcher skips static build files and prefetches but not API routes", () => {
    // A plain string has no `missing` condition, so prefetch headers cannot switch the proxy off.
    const source = config.matcher[0];
    expect(typeof source).toBe("string");
    const re = new RegExp(`^${source}$`);
    expect(re.test("/_next/static/chunks/a.js")).toBe(false);
    expect(re.test("/favicon.ico")).toBe(false);
    expect(re.test("/login")).toBe(true);
    expect(re.test("/api/auth/login")).toBe(true);
  });
});
