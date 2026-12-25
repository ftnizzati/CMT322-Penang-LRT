import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Complaint photos are sent to the server, so allow more than the 1 MB default.
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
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
