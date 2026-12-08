/*
 * Configuration de Prisma 7. Les adresses de la base sont lues dans .env.local
 * (créé par npm run db:preparer, jamais suivi par Git).
 */
import { existsSync } from "node:fs"

import { defineConfig } from "prisma/config"

if (existsSync(".env.local")) process.loadEnvFile(".env.local")

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node scripts/comptes-demo.mjs",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
    shadowDatabaseUrl: process.env["SHADOW_DATABASE_URL"],
  },
})
