import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // samodzielny serwer (.next/standalone) do obrazu Dockera, bez calego node_modules
  output: "standalone",
  devIndicators: {
    position: "bottom-right",
  },
  cacheComponents: true,
  partialPrefetching: true,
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
