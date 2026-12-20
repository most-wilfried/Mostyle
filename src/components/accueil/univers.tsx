import Image from "next/image"
import Link from "next/link"
import { ArrowRightIcon, ShirtIcon } from "lucide-react"

import { PhotoDemo } from "@/components/photos/photo-demo"
import { coiffuresEn } from "@/data/coiffures"
import { modeleOngles } from "@/data/ongles"
import { UNIVERS_DEMO } from "@/data/photos-demo"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

/*
 * Les trois univers. Les liens existent en HTML simple, sans dépendre d'aucune animation.
 * La galerie 3D prévue par le prompt n'est pas intégrée (voir docs/licences.md).
 */
/** Trois photos d'ongles variées pour la carte de l'accueil. */
const ONGLES_UNE = ["bleu-nuit-et-or", "blanc-lait-coeurs", "rouge-classique"]

export async function Univers() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const u = t.univers
  const catalogue = coiffuresEn(langue)
  const nomDe = (slug: string) => catalogue.find((c) => c.slug === slug)?.nom ?? slug
  return (
    <section id="univers" aria-labelledby="titre-univers" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 id="titre-univers" className="titre-section max-w-2xl">
          {u.titre}
        </h2>

        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          <li className="apparition">
            <Link
              href={lien(langue, "/coiffures?univers=homme")}
              className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-[box-shadow,transform] duration-300 ease-(--ease-douce) hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="grid h-52 grid-cols-3 gap-px bg-border">
                {UNIVERS_DEMO.homme.map((p) => (
                  <PhotoDemo key={p.fichier} fichier={p.fichier} alt={nomDe(p.coiffure)} sizes="(min-width: 768px) 12rem, 33vw" credit={false} className="h-full w-full" />
                ))}
              </div>
              <div className="flex flex-1 items-center justify-between gap-3 p-5">
                <div>
                  <h3 className="text-xl font-bold">{u.homme}</h3>
                  <p className="text-[0.9375rem] text-muted-foreground">{u.hommeTexte}</p>
                </div>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowRightIcon aria-hidden="true" className="size-5" />
                </span>
              </div>
            </Link>
          </li>
          <li className="apparition">
            <Link
              href={lien(langue, "/coiffures?univers=femme")}
              className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-[box-shadow,transform] duration-300 ease-(--ease-douce) hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="grid h-52 grid-cols-3 gap-px bg-border">
                {UNIVERS_DEMO.femme.map((p) => (
                  <PhotoDemo key={p.fichier} fichier={p.fichier} alt={nomDe(p.coiffure)} sizes="(min-width: 768px) 12rem, 33vw" credit={false} className="h-full w-full" />
                ))}
              </div>
              <div className="flex flex-1 items-center justify-between gap-3 p-5">
                <div>
                  <h3 className="text-xl font-bold">{u.femme}</h3>
                  <p className="text-[0.9375rem] text-muted-foreground">{u.femmeTexte}</p>
                </div>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-rose transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowRightIcon aria-hidden="true" className="size-5" />
                </span>
              </div>
            </Link>
          </li>
          <li className="apparition">
            <Link
              href={lien(langue, "/ongles")}
              className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-[box-shadow,transform] duration-300 ease-(--ease-douce) hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="grid h-52 grid-cols-3 gap-px bg-border">
                {ONGLES_UNE.map((slug) => {
                  const m = modeleOngles(slug)!
                  return (
                    <span key={slug} className="relative block overflow-hidden bg-muted">
                      <Image src={`/ongles/${m.photo.fichier}`} alt={langue === "fr" ? m.nom : m.en.nom} fill sizes="(min-width: 768px) 12rem, 33vw" className="object-cover" />
                    </span>
                  )
                })}
              </div>
              <div className="flex flex-1 items-center justify-between gap-3 p-5">
                <div>
                  <h3 className="text-xl font-bold">{u.ongles}</h3>
                  <p className="text-[0.9375rem] text-muted-foreground">{u.onglesTexte}</p>
                </div>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-mint transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowRightIcon aria-hidden="true" className="size-5" />
                </span>
              </div>
            </Link>
          </li>
        </ul>
        {/* Le dressing n'existe pas encore : une simple ligne, pas une carte vide. */}
        <p className="mt-8 flex items-start gap-3 text-[0.9375rem] text-muted-foreground">
          <ShirtIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <span>
            <span className="font-semibold text-foreground">{u.vetements}</span> · {u.vetementsTexte}{" "}
            <Link href={lien(langue, "/vetements")} className="inline-block py-3 font-semibold text-accent-strong underline-offset-4 hover:underline">
              {u.enSavoirPlus}
            </Link>
          </span>
        </p>
      </div>
    </section>
  )
}
