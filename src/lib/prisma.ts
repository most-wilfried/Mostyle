import "server-only"

import { PrismaPg } from "@prisma/adapter-pg"

import { PrismaClient } from "@/generated/prisma/client"

/*
 * Client Prisma unique. En développement, il est gardé entre deux rechargements
 * pour ne pas ouvrir une nouvelle connexion à chaque modification de fichier.
 * S'il a été créé avec un ancien client généré (schéma modifié depuis), il est remplacé.
 */
const globale = globalThis as unknown as { prisma?: PrismaClient; prismaClasse?: typeof PrismaClient }

function creer() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error("DATABASE_URL absente : lancer npm run db:preparer (voir docs/base-de-donnees.md).")
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) })
}

const aJour = globale.prisma && globale.prismaClasse === PrismaClient
if (globale.prisma && !aJour) void globale.prisma.$disconnect().catch(() => {})
export const prisma = aJour ? globale.prisma! : creer()
if (process.env.NODE_ENV !== "production") {
  globale.prisma = prisma
  globale.prismaClasse = PrismaClient
}
