import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { getBackendUrl } from "./src/lib/env";

const nextConfig: NextConfig = {
  /* config options here */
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

export default function config(phase: string): NextConfig {
  // A real production build (`next build`) without BACKEND_URL stops here, naming the variable.
  // `next typegen` also loads this file in the production build phase, but only generates types,
  // so it must not require the backend address.
  const isProductionBuild = phase === PHASE_PRODUCTION_BUILD && process.argv.includes("build");
  if (isProductionBuild) {
    getBackendUrl();
  }
  return nextConfig;
}
