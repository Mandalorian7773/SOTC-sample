import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components: tour documents are fetched through `use cache` functions,
  // so pages prerender statically today and stay fast once the repository is remote.
  cacheComponents: true,
  // Per-tour <title>/<meta> are resolved from the URL, which the URL-independent
  // prefetch shell cannot include; the fully prerendered pages make it unnecessary here.
  partialPrefetching: false,
  // Keep the screen clean when presenting from `npm run dev`.
  devIndicators: false,
  // Lets a phone on the same Wi-Fi open the dev server (http://<this computer's IP>:3000).
  // Development only; it has no effect on the built or deployed app.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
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
