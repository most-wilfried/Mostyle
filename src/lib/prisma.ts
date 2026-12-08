import "server-only"

import { PrismaPg } from "@prisma/adapter-pg"

import { PrismaClient } from "@/generated/prisma/client"

/*
 * Client Prisma unique. En développement, il est gardé entre deux rechargements
 * pour ne pas ouvrir une nouvelle connexion à chaque modification de fichier.
 */
const globale = globalThis as unknown as { prisma?: PrismaClient }

function creer() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error("DATABASE_URL absente : lancer npm run db:preparer (voir docs/base-de-donnees.md).")
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) })
}

export const prisma = globale.prisma ?? creer()
if (process.env.NODE_ENV !== "production") globale.prisma = prisma
