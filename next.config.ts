import type { NextConfig } from "next";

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
