import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { FormulaireNouveauCompte } from "@/components/admin/comptes"
import { Bloc, Chargement } from "@/components/espace/blocs"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { exigerUtilisateur } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).comptesAdmin.nouveau.titre, robots: { index: false } }
}

export default function NouveauCompte() {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu />
    </Suspense>
  )
}

async function Contenu() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const c = t.comptesAdmin
  await exigerUtilisateur(langue, "/admin/utilisateurs/nouveau", ["admin"])
  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-8 sm:px-6">
      <Link href={lien(langue, "/admin/utilisateurs")} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent-strong hover:underline">
        <ArrowLeftIcon aria-hidden="true" className="size-4" />
        {c.fiche.retour}
      </Link>
      <div>
        <h1 className="text-2xl font-bold">{c.nouveau.titre}</h1>
        <p className="mt-1 text-muted-foreground">{c.nouveau.intro}</p>
      </div>
      <Bloc titre={c.nouveau.titre}>
        <FormulaireNouveauCompte />
      </Bloc>
    </div>
  )
}
