import type { NextConfig } from "next";

/**
 * ELYSIUM_STATIC=1 produces a fully static site in /out (no server, no Proxy),
 * used for drag-and-drop hosting such as Netlify Drop. See scripts/build-static.mjs.
 */
const isStaticExport = process.env.ELYSIUM_STATIC === "1";

async function headers() {
  return [
    {
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
    {
      source: "/sw.js",
      headers: [
        { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
      ],
    },
  ];
}

const nextConfig: NextConfig = {
  // Static hosts get their headers from out/_headers instead.
  ...(isStaticExport ? { output: "export" as const } : { headers }),
  // Partial prerendering needs a server; a static export renders full pages.
  cacheComponents: !isStaticExport,
  partialPrefetching: !isStaticExport,
  poweredByHeader: false,
  experimental: {
    globalNotFound: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    unoptimized: isStaticExport,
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

export default nextConfig;
