import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Off on purpose: partial prerendering cannot carry the per-request CSP nonce (src/proxy.ts).
  cacheComponents: false,
  partialPrefetching: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
