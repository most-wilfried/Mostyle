import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRightIcon, ImageUpIcon, UsersIcon } from "lucide-react"

import { EnTetePage } from "@/components/site/en-tete-page"
import { Button } from "@/components/ui/button"
import { MODELES_ONGLES } from "@/data/ongles"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

export async function generateMetadata(): Promise<Metadata> {
  const p = (await getDictionnaire()).pages.ongles
  return { title: p.titreMeta, description: p.descriptionMeta }
}

/*
 * Catalogue public des modèles d'ongles : visible sans compte.
 * Chaque modèle ouvre l'essai avec ce modèle déjà choisi (connexion demandée à ce moment-là).
 */
export default async function PageOngles() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const p = t.pages.ongles
  return (
    <>
      <EnTetePage titre={p.titre} intro={p.intro}>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild variant="outline" size="lg" className="h-auto min-h-11 max-w-full shrink py-2.5 whitespace-normal">
            <Link href={lien(langue, "/professionnels?service=ongles")}>
              <UsersIcon aria-hidden="true" />
              {p.trouver}
            </Link>
          </Button>
        </div>
      </EnTetePage>
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <p className="text-[0.9375rem] text-muted-foreground">{p.modeles.replace("{n}", String(MODELES_ONGLES.length))}</p>
        <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          {MODELES_ONGLES.map((m) => {
            const nom = langue === "fr" ? m.nom : m.en.nom
            return (
              <li key={m.slug} className="group relative">
                <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-muted">
                  <Image
                    src={`/ongles/${m.photo.fichier}`}
                    alt={nom}
                    width={m.photo.largeur}
                    height={m.photo.hauteur}
                    sizes="(min-width: 1024px) 270px, (min-width: 640px) 30vw, 45vw"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                  />
                  <a
                    href={m.photo.lien}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute right-1.5 bottom-1.5 z-10 max-w-[90%] truncate rounded-full bg-foreground/65 px-2 py-0.5 text-[0.8125rem] text-background hover:underline"
                  >
                    {m.photo.auteur} · {m.photo.source}
                  </a>
                </div>
                <h2 className="mt-2.5 font-bold leading-snug">
                  <Link
                    href={lien(langue, `/essai/ongles?modele=${m.slug}`)}
                    aria-label={p.essayerAria.replace("{nom}", nom)}
                    className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                  >
                    {nom}
                  </Link>
                </h2>
                <p className="mt-0.5 text-[0.875rem] text-muted-foreground">{langue === "fr" ? m.resume : m.en.resume}</p>
                <p className="mt-1.5 inline-flex items-center gap-1 text-[0.9375rem] font-semibold text-accent-strong group-hover:underline">
                  {p.essayer}
                  <ArrowRightIcon aria-hidden="true" className="size-4" />
                </p>
              </li>
            )
          })}
        </ul>

        <div className="mt-12 flex flex-col gap-4 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold">{p.persoTitre}</h2>
            <p className="mt-1 text-muted-foreground">{p.persoTexte}</p>
          </div>
          <Button asChild size="lg">
            <Link href={lien(langue, "/essai/ongles?modele=perso")}>
              <ImageUpIcon aria-hidden="true" />
              {p.persoLien}
            </Link>
          </Button>
        </div>
      </div>
    </>
  )
}
