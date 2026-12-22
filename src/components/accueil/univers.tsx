import Image from "next/image"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { PhotoDemo } from "@/components/photos/photo-demo"
import { cheminPhotoBeaute, modelesBeaute, type CategorieBeaute } from "@/data/beaute"
import { coiffuresEn } from "@/data/coiffures"
import { modeleOngles } from "@/data/ongles"
import { UNIVERS_DEMO } from "@/data/photos-demo"
import { cheminPhotoSoin, soin } from "@/data/soins"
import { lien, type Langue } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

/*
 * Les univers beauté : six cartes de trois photos, en deux rangées de trois.
 * Coiffures homme, coiffures femme, ongles (avec la pédicure) ; visage (maquillage, sourcils, cils),
 * soins du visage et épilation, massage. Les liens existent en HTML simple, sans dépendre d'aucune animation.
 */

type Photo = { src: string; alt: string } | { demo: string; alt: string }

/** Une photo de modèle beauté (maquillage, sourcils, cils), par catégorie et slug. */
function photoBeaute(categorie: CategorieBeaute, slug: string, langue: Langue): Photo[] {
  const m = modelesBeaute(categorie).find((x) => x.slug === slug)
  return m ? [{ src: cheminPhotoBeaute(m), alt: langue === "fr" ? m.nom : m.en.nom }] : []
}

function photoSoin(slug: string, langue: Langue): Photo[] {
  const s = soin(slug)
  return s ? [{ src: cheminPhotoSoin(s), alt: langue === "fr" ? s.nom : s.en.nom }] : []
}

function photoOngles(slug: string, langue: Langue): Photo[] {
  const m = modeleOngles(slug)
  return m ? [{ src: `/ongles/${m.photo.fichier}`, alt: langue === "fr" ? m.nom : m.en.nom }] : []
}

/** Couleur du rond de la flèche : les couleurs se mélangent, sans bleu réservé aux hommes ni rose aux femmes. */
const PASTILLES = ["bg-primary", "bg-rose", "bg-mint", "bg-mint", "bg-primary", "bg-rose"]

export async function Univers() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const u = t.univers
  const catalogue = coiffuresEn(langue)
  const nomDe = (slug: string) => catalogue.find((c) => c.slug === slug)?.nom ?? slug

  const cartes: { cle: string; href: string; titre: string; texte: string; photos: Photo[] }[] = [
    {
      cle: "homme",
      href: "/coiffures?univers=homme",
      titre: u.homme,
      texte: u.hommeTexte,
      photos: UNIVERS_DEMO.homme.map((p) => ({ demo: p.fichier, alt: nomDe(p.coiffure) })),
    },
    {
      cle: "femme",
      href: "/coiffures?univers=femme",
      titre: u.femme,
      texte: u.femmeTexte,
      photos: UNIVERS_DEMO.femme.map((p) => ({ demo: p.fichier, alt: nomDe(p.coiffure) })),
    },
    {
      cle: "ongles",
      href: "/#ongles",
      titre: u.ongles,
      texte: u.onglesTexte,
      photos: [...photoOngles("bleu-nuit-et-or", langue), ...photoOngles("french-bleu-chrome", langue), ...photoSoin("pedicure", langue)],
    },
    {
      cle: "visage",
      href: "/#visage",
      titre: u.visage,
      texte: u.visageTexte,
      photos: [
        ...photoBeaute("maquillage", "naturel-lumineux", langue),
        ...photoBeaute("sourcils", "microblading-poil-a-poil", langue),
        ...photoBeaute("cils", "volume-russe", langue),
      ],
    },
    {
      cle: "soins",
      href: "/#soins",
      titre: u.soins,
      texte: u.soinsTexte,
      photos: [...photoSoin("soin-visage-salon", langue), ...photoSoin("masque-visage", langue), ...photoSoin("epilation-sourcils", langue)],
    },
    {
      cle: "massage",
      href: "/professionnels?service=massage",
      titre: u.massage,
      texte: u.massageTexte,
      photos: [...photoSoin("massage-dos", langue), ...photoSoin("massage-pierres", langue), ...photoSoin("massage-epaules", langue)],
    },
  ]

  return (
    <section id="univers" aria-labelledby="titre-univers" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 id="titre-univers" className="titre-section max-w-2xl">
          {u.titre}
        </h2>
        <p className="mt-2 max-w-xl text-muted-foreground">{u.texte}</p>

        <ul className="mt-8 grid gap-5 sm:grid-cols-2 md:grid-cols-3">
          {cartes.map((c, i) => (
            <li key={c.cle} className="apparition">
              <Link
                href={lien(langue, c.href)}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-[box-shadow,transform] duration-300 ease-(--ease-douce) hover:-translate-y-1 hover:shadow-lift"
              >
                <div className="grid h-52 grid-cols-3 gap-px bg-border">
                  {c.photos.map((p) =>
                    "demo" in p ? (
                      <PhotoDemo key={p.demo} fichier={p.demo} alt={p.alt} sizes="(min-width: 768px) 12rem, 33vw" credit={false} className="h-full w-full" />
                    ) : (
                      <span key={p.src} className="relative block overflow-hidden bg-muted">
                        <Image src={p.src} alt={p.alt} fill sizes="(min-width: 768px) 12rem, 33vw" className="object-cover" />
                      </span>
                    )
                  )}
                </div>
                <div className="flex flex-1 items-center justify-between gap-3 p-5">
                  <div>
                    <h3 className="text-xl font-bold">{c.titre}</h3>
                    <p className="text-[0.9375rem] text-muted-foreground">{c.texte}</p>
                  </div>
                  <span className={`flex size-11 shrink-0 items-center justify-center rounded-full transition-transform duration-300 group-hover:translate-x-1 ${PASTILLES[i]}`}>
                    <ArrowRightIcon aria-hidden="true" className="size-5" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
