import { Suspense } from "react"
import { redirect } from "next/navigation"

import { Chargement } from "@/components/espace/blocs"
import { lien } from "@/i18n/config"
import { getLangue } from "@/i18n/serveur"
import { prisma } from "@/lib/prisma"
import { CHEMIN_COMPLETER_PROFIL, CHEMIN_ESPACE, suiteSure, utilisateurCourant } from "@/lib/session"

export const metadata = { robots: { index: false } }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/** Retour de Google : envoie la personne vers son espace, ou vers « Compléter mon profil ». */
export default function ApresConnexion({ searchParams }: Props) {
  return (
    <Suspense fallback={<Chargement />}>
      <Aiguillage searchParams={searchParams} />
    </Suspense>
  )
}

async function Aiguillage({ searchParams }: Props) {
  const langue = await getLangue()
  const suite = suiteSure((await searchParams).suite)
  const u = await utilisateurCourant()
  if (!u) redirect(lien(langue, "/connexion?erreur=google"))
  await prisma.user.update({ where: { id: u.id }, data: { langue } }).catch(() => {})
  if (!u.telephone && u.espace !== "admin") redirect(lien(langue, `${CHEMIN_COMPLETER_PROFIL}${suite ? `?suite=${encodeURIComponent(suite)}` : ""}`))
  redirect(lien(langue, suite ?? CHEMIN_ESPACE[u.espace]))
  return null
}
