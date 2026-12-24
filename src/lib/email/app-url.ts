// Server only: the address used in emailed links.
import "server-only";

// Never built from the request's Host header: a forged header would put the token on another site.
export function appUrl() {
  const url = process.env.APP_URL || (process.env.NODE_ENV === "development" ? "http://localhost:5000" : "");
  if (!url) throw new Error("APP_URL is not set.");
  return url.replace(/\/+$/, "");
}
