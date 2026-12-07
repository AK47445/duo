import type { NextConfig } from "next";
import { BASE_PATH } from "./lib/basePath";

const nextConfig: NextConfig = {
  // Served at ayank.org/breachmeter (ayank.org's vercel.json forwards that path here).
  basePath: BASE_PATH,
  async redirects() {
    // The bare Vercel address still works: send it to the app's real home.
    return [{ source: "/", destination: BASE_PATH, basePath: false, permanent: false }];
  },
  experimental: {
    agentFeedback: true,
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
