import "server-only"

import { prisma } from "@/lib/prisma"

/* Lectures de la messagerie, toujours filtrées sur la personne connectée. */

export async function conversationsDe(userId: string) {
  const convs = await prisma.conversation.findMany({
    where: { OR: [{ clientId: userId }, { professionnelId: userId }] },
    orderBy: { majLe: "desc" },
    include: {
      client: { select: { id: true, prenom: true, nom: true } },
      professionnel: { select: { id: true, prenom: true, nom: true, professionnel: { select: { nomSalon: true } } } },
      messages: { orderBy: { creeLe: "desc" }, take: 1 },
      _count: { select: { messages: { where: { auteurId: { not: userId }, luLe: null } } } },
    },
  })
  return convs.map((c) => {
    const estClient = c.clientId === userId
    const autre = estClient ? c.professionnel : c.client
    const nomAutre = estClient ? (c.professionnel.professionnel?.nomSalon ?? `${autre.prenom} ${autre.nom}`) : `${autre.prenom} ${autre.nom}`
    return { id: c.id, nomAutre, dernier: c.messages[0] ?? null, nonLus: c._count.messages, majLe: c.majLe }
  })
}

export async function nombreNonLus(userId: string) {
  return prisma.message.count({
    where: { luLe: null, auteurId: { not: userId }, conversation: { OR: [{ clientId: userId }, { professionnelId: userId }] } },
  })
}

export async function conversationDetail(conversationId: string, userId: string) {
  const c = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: {
      client: { select: { id: true, prenom: true, nom: true } },
      professionnel: { select: { id: true, prenom: true, nom: true, professionnel: { select: { nomSalon: true, services: true, deplacement: true } } } },
      messages: { orderBy: { creeLe: "asc" }, take: 300, include: { rendezVous: true } },
    },
  })
  if (!c || (c.clientId !== userId && c.professionnelId !== userId)) return null
  return c
}

export async function rendezVousAVenir(userId: string, limite = 5) {
  return prisma.rendezVous.findMany({
    where: { OR: [{ clientId: userId }, { professionnelId: userId }], statut: { in: ["propose", "confirme"] }, debut: { gte: new Date(Date.now() - 2 * 60 * 60 * 1000) } },
    orderBy: { debut: "asc" },
    take: limite,
    include: {
      client: { select: { prenom: true, nom: true } },
      professionnel: { select: { prenom: true, nom: true, professionnel: { select: { nomSalon: true } } } },
    },
  })
}
