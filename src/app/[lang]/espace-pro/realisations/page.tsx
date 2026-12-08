import type { Metadata } from "next"
import { Suspense } from "react"

import { Chargement } from "@/components/espace/blocs"
import { CatalogueRealisations } from "@/components/realisations/catalogue-realisations"
import { EnTetePage } from "@/components/site/en-tete-page"
import { COIFFURES } from "@/data/coiffures"
import { estService, estVue } from "@/data/services"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).realisations.titre, robots: { index: false } }
}

export default async function PageRealisations() {
  const t = await getDictionnaire()
  return (
    <>
      <EnTetePage titre={t.realisations.titre} intro={t.realisations.intro} />
      <Suspense fallback={<Chargement />}>
        <Contenu />
      </Suspense>
    </>
  )
}

async function Contenu() {
  const langue = await getLangue()
  const u = await exigerUtilisateur(langue, "/espace-pro/realisations", ["pro"])
  const pro = u.professionnel!
  const realisations = await prisma.realisation.findMany({ where: { professionnelId: pro.id }, orderBy: { creeLe: "desc" }, include: { vues: true } })
  return (
    <CatalogueRealisations
      services={pro.services.filter(estService)}
      coiffures={COIFFURES.map((c) => ({ slug: c.slug, nom: langue === "fr" ? c.nom : c.en.nom }))}
      realisations={realisations.map((r) => ({
        id: r.id,
        titre: r.titre,
        service: estService(r.service) ? r.service : "coiffure",
        description: r.description,
        prix: r.prix,
        vues: r.vues.filter((v) => estVue(v.vue)).map((v) => ({ vue: v.vue as never, src: v.fichier, largeur: v.largeur, hauteur: v.hauteur })),
      }))}
    />
  )
}
