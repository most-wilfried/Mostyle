import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { EnTetePage } from "@/components/site/en-tete-page"
import { Badge } from "@/components/ui/badge"
import { CATEGORIES_BEAUTE, cheminPhotoBeaute, modelesBeaute } from "@/data/beaute"
import { COIFFURES } from "@/data/coiffures"
import { MODELES_ONGLES, modeleOngles } from "@/data/ongles"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

export async function generateMetadata(): Promise<Metadata> {
  const p = (await getDictionnaire()).pages.modeles
  return { title: p.titreMeta, description: p.descriptionMeta }
}

/*
 * Toutes les catégories de modèles au même endroit : un seul lien « Modèles » dans la barre,
 * quel que soit leur nombre. Une catégorie n'apparaît que lorsqu'elle a des photos.
 */
export default async function PageModeles() {
  const langue = await getLangue()
  const p = (await getDictionnaire()).pages.modeles
  const photo = (slug: string) => COIFFURES.find((c) => c.slug === slug)?.photo
  const coiffures = ["box-braids", "waves", "afro-volume"].map((s) => photo(s)).filter((x) => !!x).map((x) => `/coiffures/${x!.fichier}`)
  const ongles = ["bleu-nuit-et-or", "blanc-lait-coeurs", "rouge-classique"].map((s) => `/ongles/${modeleOngles(s)!.photo.fichier}`)
  const categories = [
    { href: "/coiffures", titre: p.coiffures, texte: p.coiffuresTexte, photos: coiffures, nombre: COIFFURES.length, essai: true },
    { href: "/ongles", titre: p.ongles, texte: p.onglesTexte, photos: ongles, nombre: MODELES_ONGLES.length, essai: true },
    // Maquillage, sourcils, cils : visibles dès qu'ils ont au moins trois photos ; essai pas encore disponible.
    ...CATEGORIES_BEAUTE.map((c) => {
      const modeles = modelesBeaute(c)
      return { href: `/${c}`, titre: p[c], texte: p[`${c}Texte`], photos: modeles.slice(0, 3).map(cheminPhotoBeaute), nombre: modeles.length, essai: false }
    }).filter((c) => c.photos.length === 3),
  ]
  return (
    <>
      <EnTetePage titre={p.titre} intro={p.intro} />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <ul className="grid gap-5 md:grid-cols-2">
          {categories.map((c) => (
            <li key={c.href}>
              <Link
                href={lien(langue, c.href)}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-shadow duration-300 hover:shadow-lift"
              >
                <div className="grid h-52 grid-cols-3 gap-px bg-border sm:h-60">
                  {c.photos.map((src) => (
                    <span key={src} className="relative block overflow-hidden bg-muted">
                      <Image src={src} alt="" fill sizes="(min-width: 768px) 16rem, 33vw" className="object-cover object-top" />
                    </span>
                  ))}
                </div>
                <div className="flex flex-1 items-center justify-between gap-3 p-5">
                  <div>
                    <h2 className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xl font-bold">
                      {c.titre}
                      <Badge variant={c.essai ? "simulation" : "bientot"}>{c.essai ? p.essai : p.essaiBientot}</Badge>
                    </h2>
                    <p className="text-[0.9375rem] text-muted-foreground">
                      {p.nombre.replace("{n}", String(c.nombre))} · {c.texte}
                    </p>
                  </div>
                  <ArrowRightIcon aria-hidden="true" className="size-5 shrink-0 text-accent-strong transition-transform duration-300 group-hover:translate-x-1" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-[0.9375rem] text-muted-foreground">{p.bientot}</p>
      </div>
    </>
  )
}
