import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // An uploaded panchanga PDF passes through a server action.
  experimental: { serverActions: { bodySizeLimit: "40mb" } },
  // Lets the dev server's live reload work when opened as 127.0.0.1.
  allowedDevOrigins: ["127.0.0.1"],
  // Only the container image needs the standalone server.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  // Addresses without a language go to the one last chosen, Nepali by default.
  async redirects() {
    const path = "/:path((?!(?:ne|en)(?:/|$)|_next/|calling/|.*\\.).*)";
    const english = [{ type: "cookie" as const, key: "NEXT_LOCALE", value: "en" }];
    return [
      { source: "/", has: english, destination: "/en", permanent: false },
      { source: "/", destination: "/ne", permanent: false },
      { source: path, has: english, destination: "/en/:path", permanent: false },
      { source: path, destination: "/ne/:path", permanent: false },
    ];
  },
  // The browser reaches the calling API through this site, so it needs no CORS.
  async rewrites() {
    const api = process.env.API_URL ?? "http://127.0.0.1:8081";
    return [{ source: "/calling/:path*", destination: `${api}/api/:path*` }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default createNextIntlPlugin("./src/i18n/request.ts")(nextConfig);
