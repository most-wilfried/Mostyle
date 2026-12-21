import type { Metadata } from "next"
import { Suspense } from "react"

import { SecuriteDeuxFacteurs } from "@/components/admin/activation-deux-facteurs"
import { Chargement } from "@/components/espace/blocs"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { CHEMIN_SECURITE_ADMIN, exigerUtilisateur } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).securiteAdmin.titre, robots: { index: false } }
}

export default function SecuriteAdmin() {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu />
    </Suspense>
  )
}

async function Contenu() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const s = t.securiteAdmin
  const u = await exigerUtilisateur(langue, CHEMIN_SECURITE_ADMIN, ["admin"])
  return (
    <div className="mx-auto w-full max-w-xl space-y-5 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold">{s.titre}</h1>
        <p className="mt-1 text-muted-foreground">{s.intro}</p>
      </div>
      <SecuriteDeuxFacteurs active={u.deuxFacteurs} />
    </div>
  )
}
