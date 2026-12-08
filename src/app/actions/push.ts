"use server"

import { prisma } from "@/lib/prisma"
import { utilisateurCourant } from "@/lib/session"

/* Abonnements aux notifications du navigateur, rattachés au compte connecté. */

type Abonnement = { endpoint: string; keys: { p256dh: string; auth: string } }

const valide = (a: Abonnement) =>
  typeof a?.endpoint === "string" &&
  a.endpoint.startsWith("https://") &&
  a.endpoint.length < 1000 &&
  typeof a.keys?.p256dh === "string" &&
  typeof a.keys?.auth === "string" &&
  a.keys.p256dh.length < 200 &&
  a.keys.auth.length < 100

export async function enregistrerAbonnement(a: Abonnement, appareil: string) {
  const u = await utilisateurCourant()
  if (!u) return { erreur: "acces" }
  if (!valide(a)) return { erreur: "formulaire" }
  await prisma.abonnementPush.upsert({
    where: { endpoint: a.endpoint },
    create: { userId: u.id, endpoint: a.endpoint, p256dh: a.keys.p256dh, auth: a.keys.auth, appareil: appareil.slice(0, 120) },
    update: { userId: u.id, p256dh: a.keys.p256dh, auth: a.keys.auth, appareil: appareil.slice(0, 120) },
  })
  return { ok: true }
}

export async function supprimerAbonnement(endpoint: string) {
  const u = await utilisateurCourant()
  if (!u) return { erreur: "acces" }
  await prisma.abonnementPush.deleteMany({ where: { endpoint, userId: u.id } })
  return { ok: true }
}
