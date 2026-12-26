import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Complaint photos are sent to the server, so allow more than the 1 MB default.
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  // Basic hardening headers. No Content-Security-Policy yet: the map relies on inline styles.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // The map's "My location" button needs geolocation on this site.
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
        ],
      },
    ];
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
