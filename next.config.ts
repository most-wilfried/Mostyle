import { networkInterfaces } from "node:os";

import type { NextConfig } from "next";

/**
 * Adresses IPv4 actuelles de l'ordinateur sur le réseau local (Wi-Fi, câble).
 * L'adresse change quand on change de réseau : la lire au démarrage évite que le site,
 * ouvert depuis un téléphone, s'affiche sans JavaScript (boutons sans effet).
 */
function adressesLocales() {
  return Object.values(networkInterfaces())
    .flat()
    .filter((a) => a && a.family === "IPv4" && !a.internal && /^(192\.168|10\.|172\.(1[6-9]|2\d|3[01]))\./.test(a.address))
    .map((a) => a!.address);
}

const nextConfig: NextConfig = {
  // Permet d'ouvrir le site de développement depuis un téléphone du même Wi-Fi.
  allowedDevOrigins: adressesLocales(),
  cacheComponents: true,
  experimental: {
    // Photos des réalisations : réduites dans le navigateur, puis vérifiées par le serveur.
    serverActions: { bodySizeLimit: "12mb" },
  },
  partialPrefetching: true,
  // En-têtes de sécurité (guide PWA de Next.js) et service worker jamais mis en cache.
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(self), geolocation=(self), microphone=()" },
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
    ]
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
