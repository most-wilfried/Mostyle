import Image from "next/image"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cheminPhotoBeaute, modelesBeaute, SERVICE_CATEGORIE, type CategorieBeaute } from "@/data/beaute"
import { MODELES_ONGLES } from "@/data/ongles"
import { cheminPhotoSoin, lienSoin, SOINS, soin } from "@/data/soins"
import { lien, type Langue } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"

/*
 * Sections « à découvrir » de l'accueil, sur le modèle de « Coiffures à découvrir » :
 * - ongles : manucure, pose d'ongles, nail art et pédicure ;
 * - visage : maquillage, sourcils (microblading) et cils ;
 * - soins : soins du visage, épilation et massage, sans essai : chaque photo mène aux professionnel(le)s.
 */

type Carte = {
  cle: string
  src: string
  largeur: number
  hauteur: number
  nom: string
  resume: string
  href: string
  action: string
  aria: string
  credit: string
  lienCredit: string
}

function RangeeCartes({ cartes }: { cartes: Carte[] }) {
  return (
    <ul className="rangee-defilante -mx-4 mt-8 flex gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
      {cartes.map((c) => (
        <li key={c.cle} className="group relative w-[62%] shrink-0 sm:w-auto">
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-muted">
            <Image
              src={c.src}
              alt={c.nom}
              width={c.largeur}
              height={c.hauteur}
              sizes="(min-width: 1024px) 270px, (min-width: 640px) 30vw, 62vw"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
            />
            <a
              href={c.lienCredit}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute right-1.5 bottom-1.5 z-10 max-w-[90%] truncate rounded-full bg-foreground/65 px-2 py-0.5 text-[0.8125rem] text-background hover:underline"
            >
              {c.credit}
            </a>
          </div>
          <h3 className="mt-2.5 font-bold leading-snug">
            <Link href={c.href} aria-label={c.aria} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
              {c.nom}
            </Link>
          </h3>
          <p className="mt-0.5 text-[0.875rem] text-muted-foreground">{c.resume}</p>
          <p className="mt-1.5 text-[0.9375rem] font-semibold text-accent-strong group-hover:underline">
            {c.action}
            <ArrowRightIcon aria-hidden="true" className="ml-1 inline size-4 align-[-0.2em]" />
          </p>
        </li>
      ))}
    </ul>
  )
}

function EnTeteSection({ id, titre, texte, badge }: { id: string; titre: string; texte: string; badge?: string }) {
  return (
    <div>
      <h2 id={id} className="titre-section max-w-2xl">
        {titre}
      </h2>
      <p className="mt-2 max-w-xl text-muted-foreground">{texte}</p>
      {badge && (
        <Badge variant="bientot" className="mt-3 max-w-full whitespace-normal">
          {badge}
        </Badge>
      )}
    </div>
  )
}

function Liens({ liens }: { liens: { href: string; texte: string }[] }) {
  return (
    <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
      {liens.map((l) => (
        <Button key={l.href} asChild variant="link" className="px-0">
          <Link href={l.href}>
            {l.texte}
            <ArrowRightIcon aria-hidden="true" />
          </Link>
        </Button>
      ))}
    </div>
  )
}

const credit = (p: { auteur: string; source: string }) => (p.auteur ? `${p.auteur} · ${p.source}` : p.source)

/** Sept modèles d'ongles variés, puis la pédicure. */
const ONGLES_ACCUEIL = ["nude-naturel", "french-bleu-chrome", "chrome-rose-argent", "rouge-classique", "abstrait-multicolore", "bleu-nuit-et-or", "blanc-lait-coeurs"]

export async function OnglesADecouvrir() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const d = t.decouvrir
  const o = t.pages.ongles
  const cartes: Carte[] = MODELES_ONGLES.filter((m) => ONGLES_ACCUEIL.includes(m.slug)).map((m) => {
    const nom = langue === "fr" ? m.nom : m.en.nom
    return {
      cle: m.slug,
      src: `/ongles/${m.photo.fichier}`,
      largeur: m.photo.largeur,
      hauteur: m.photo.hauteur,
      nom,
      resume: langue === "fr" ? m.resume : m.en.resume,
      href: lien(langue, `/essai/ongles?modele=${m.slug}`),
      action: o.essayer,
      aria: o.essayerAria.replace("{nom}", nom),
      credit: credit(m.photo),
      lienCredit: m.photo.lien,
    }
  })
  const pedicure = soin("pedicure")
  if (pedicure) cartes.push(carteSoin(pedicure, langue, d.trouver, d.trouverAria))
  return (
    <section id="ongles" aria-labelledby="titre-ongles" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <EnTeteSection id="titre-ongles" titre={d.ongles.titre} texte={d.ongles.texte} />
        <RangeeCartes cartes={cartes} />
        <Liens
          liens={[
            { href: lien(langue, "/ongles"), texte: d.ongles.tous },
            { href: lien(langue, "/professionnels?service=pedicure"), texte: d.ongles.pedicure },
          ]}
        />
      </div>
    </section>
  )
}

/** Combien de modèles de chaque catégorie montrer : 8 cartes en tout. */
const VISAGE_ACCUEIL: Record<CategorieBeaute, number> = { maquillage: 3, sourcils: 3, cils: 2 }

export async function VisageADecouvrir() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const d = t.decouvrir
  const b = t.pages.beaute
  // En alternance : maquillage, sourcils, cils, maquillage…
  const listes = (Object.keys(VISAGE_ACCUEIL) as CategorieBeaute[]).map((c) => modelesBeaute(c).slice(0, VISAGE_ACCUEIL[c]))
  const modeles = Array.from({ length: Math.max(...listes.map((l) => l.length)) }, (_, i) => listes.flatMap((l) => (l[i] ? [l[i]] : []))).flat()
  const cartes: Carte[] = modeles.map((m) => {
    const nom = langue === "fr" ? m.nom : m.en.nom
    return {
      cle: `${m.categorie}-${m.slug}`,
      src: cheminPhotoBeaute(m),
      largeur: m.photo.largeur,
      hauteur: m.photo.hauteur,
      nom,
      resume: langue === "fr" ? m.resume : m.en.resume,
      href: lien(langue, `/professionnels?service=${SERVICE_CATEGORIE[m.categorie]}&specialite=${m.specialite}`),
      action: b.trouverModele,
      aria: b.trouverAria.replace("{nom}", nom),
      credit: credit(m.photo),
      lienCredit: m.photo.lien,
    }
  })
  return (
    <section id="visage" aria-labelledby="titre-visage" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <EnTeteSection id="titre-visage" titre={d.visage.titre} texte={d.visage.texte} badge={b.essaiBientot} />
        <RangeeCartes cartes={cartes} />
        <Liens
          liens={[
            { href: lien(langue, "/maquillage"), texte: d.visage.maquillage },
            { href: lien(langue, "/sourcils"), texte: d.visage.sourcils },
            { href: lien(langue, "/cils"), texte: d.visage.cils },
          ]}
        />
      </div>
    </section>
  )
}

function carteSoin(s: (typeof SOINS)[number], langue: Langue, action: string, aria: string): Carte {
  const nom = langue === "fr" ? s.nom : s.en.nom
  return {
    cle: s.slug,
    src: cheminPhotoSoin(s),
    largeur: s.photo.largeur,
    hauteur: s.photo.hauteur,
    nom,
    resume: langue === "fr" ? s.resume : s.en.resume,
    href: lien(langue, lienSoin(s)),
    action,
    aria: aria.replace("{nom}", nom),
    credit: credit(s.photo),
    lienCredit: s.photo.lien,
  }
}

export async function SoinsADecouvrir() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const d = t.decouvrir
  const cartes = SOINS.filter((s) => s.service !== "pedicure").map((s) => carteSoin(s, langue, d.trouver, d.trouverAria))
  return (
    <section id="soins" aria-labelledby="titre-soins" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <EnTeteSection id="titre-soins" titre={d.soins.titre} texte={d.soins.texte} />
        <RangeeCartes cartes={cartes} />
        <Liens
          liens={[
            { href: lien(langue, "/professionnels?service=soins-visage"), texte: d.soins.visage },
            { href: lien(langue, "/professionnels?service=epilation"), texte: d.soins.epilation },
            { href: lien(langue, "/professionnels?service=massage"), texte: d.soins.massage },
          ]}
        />
      </div>
    </section>
  )
}
