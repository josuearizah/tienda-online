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
  // A production build without BACKEND_URL stops here, naming the variable.
  if (phase === PHASE_PRODUCTION_BUILD) {
    getBackendUrl();
  }
  return nextConfig;
}
