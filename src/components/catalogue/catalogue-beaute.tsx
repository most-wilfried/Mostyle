import Image from "next/image"
import Link from "next/link"
import { ArrowRightIcon, UsersIcon } from "lucide-react"

import { EnTetePage } from "@/components/site/en-tete-page"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cheminPhotoBeaute, modelesBeaute, SERVICE_CATEGORIE, type CategorieBeaute } from "@/data/beaute"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

/*
 * Catalogue public d'une catégorie (maquillage, sourcils, cils), visible sans compte.
 * Pas encore d'essai : chaque modèle mène aux professionnel(le)s, spécialistes du style en premier.
 */
export async function CatalogueBeaute({ categorie }: { categorie: CategorieBeaute }) {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const b = t.pages.beaute
  const c = b[categorie]
  const service = SERVICE_CATEGORIE[categorie]
  const modeles = modelesBeaute(categorie)
  return (
    <>
      <EnTetePage titre={c.titre} intro={c.intro}>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button asChild variant="outline" size="lg" className="h-auto min-h-11 max-w-full shrink py-2.5 whitespace-normal">
            <Link href={lien(langue, `/professionnels?service=${service}`)}>
              <UsersIcon aria-hidden="true" />
              {c.trouver}
            </Link>
          </Button>
          <Badge variant="bientot" className="max-w-full whitespace-normal">
            {b.essaiBientot}
          </Badge>
        </div>
      </EnTetePage>
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        {modeles.length === 0 ? (
          <p className="text-muted-foreground">{b.aucun}</p>
        ) : (
          <>
            <p className="text-[0.9375rem] text-muted-foreground">{b.modeles.replace("{n}", String(modeles.length))}</p>
            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
              {modeles.map((m) => {
                const nom = langue === "fr" ? m.nom : m.en.nom
                return (
                  <li key={m.slug} className="group relative">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-muted">
                      <Image
                        src={cheminPhotoBeaute(m)}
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
                        {m.photo.auteur ? `${m.photo.auteur} · ${m.photo.source}` : m.photo.source}
                      </a>
                    </div>
                    <h2 className="mt-2.5 font-bold leading-snug">
                      <Link
                        href={lien(langue, `/professionnels?service=${service}&specialite=${m.specialite}`)}
                        aria-label={b.trouverAria.replace("{nom}", nom)}
                        className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                      >
                        {nom}
                      </Link>
                    </h2>
                    <p className="mt-0.5 text-[0.875rem] text-muted-foreground">{langue === "fr" ? m.resume : m.en.resume}</p>
                    <p className="mt-1.5 text-[0.9375rem] font-semibold text-accent-strong group-hover:underline">
                      {b.trouverModele}
                      <ArrowRightIcon aria-hidden="true" className="ml-1 inline size-4 align-[-0.2em]" />
                    </p>
                  </li>
                )
              })}
            </ul>
          </>
        )}
        <p className="mt-12 border-t border-border pt-8 text-[0.9375rem] text-muted-foreground">{b.bientotTexte}</p>
      </div>
    </>
  )
}
