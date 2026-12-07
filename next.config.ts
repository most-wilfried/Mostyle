import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Permet d'ouvrir le site de développement depuis un téléphone du même Wi-Fi.
  allowedDevOrigins: ["192.168.1.197"],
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
