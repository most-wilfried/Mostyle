import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

import { Chargement } from "@/components/espace/blocs"
import { ListeMesEssais, type EssaiAffiche } from "@/components/essai/liste-mes-essais"
import { EnTetePage } from "@/components/site/en-tete-page"
import { Button } from "@/components/ui/button"
import { trouverCoiffure } from "@/data/coiffures"
import { modeleOngles } from "@/data/ongles"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { essaisDe } from "@/lib/essais"
import { exigerUtilisateur } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).essaiPhoto.mesEssais, robots: { index: false } }
}

export default function PageMesEssais() {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu />
    </Suspense>
  )
}

async function Contenu() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const e = t.essaiPhoto
  const u = await exigerUtilisateur(langue, "/essai/mes-essais")
  const { essais, gratuitsRestants, test } = await essaisDe(u.id, u.email)
  const date = new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { dateStyle: "long", timeZone: "Africa/Douala" })
  const liste: EssaiAffiche[] = essais.map((x) => ({
    id: x.id,
    domaine: x.domaine,
    photo: x.photo,
    resultat: x.resultat,
    vues: x.vuesRendues.flatMap((v) => (v in e.vues.noms ? [{ nom: e.vues.noms[v as keyof typeof e.vues.noms], src: `/medias/essais/${u.id}/${x.id}-${v}-resultat.webp` }] : [])),
    statut: x.statut,
    message: langue === "fr" ? x.messageFr : x.messageEn,
    suggestions: x.suggestions.flatMap((s) => {
      const c = trouverCoiffure(s, langue)
      return c ? [{ slug: c.slug, nom: c.nom }] : []
    }),
    coiffure: x.domaine === "ongles" ? nomOngles(x.coiffure, langue, t.essaiPhoto.importModele.nom) : (trouverCoiffure(x.coiffure, langue)?.nom ?? x.coiffure),
    fait: date.format(x.creeLe),
    accord: x.accordPresentation,
    suppressionLe: x.supprimerLe ? date.format(x.supprimerLe) : null,
  }))
  return (
    <>
      <EnTetePage titre={e.mesEssais} intro={e.mesEssaisIntro}>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button asChild>
            <Link href={lien(langue, "/essai")}>{e.faireEssai}</Link>
          </Button>
          <p className="text-[0.875rem] text-muted-foreground">{test ? e.illimite : gratuitsRestants.coiffure > 0 ? e.restants.replace("{n}", String(gratuitsRestants.coiffure)) : e.plusDeGratuits}</p>
        </div>
      </EnTetePage>
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <ListeMesEssais essais={liste} />
      </div>
    </>
  )
}

function nomOngles(slug: string, langue: string, perso: string) {
  const m = modeleOngles(slug)
  if (m) return langue === "fr" ? m.nom : m.en.nom
  return slug === "perso" ? perso : slug
}
