import Link from "next/link";

// Replaces the default Next.js 404 page, whose inline styles are blocked by the CSP in src/proxy.ts.
// Style with classes only here: no `style` attributes or <style> tags. Copy: docs/V1/UI_DESIGN.md 4.12.
export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-4 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-text-muted">The page you are looking for does not exist.</p>
      <Link href="/" className="inline-flex min-h-11 items-center font-medium text-link underline">
        Go to home page
      </Link>
    </main>
  );
}
