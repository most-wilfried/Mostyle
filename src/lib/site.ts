/* Liens et formats communs à tout le site. Les libellés viennent des dictionnaires (src/i18n). */

import type { Langue } from "@/i18n/config"
import type { Dictionnaire } from "@/i18n/dictionnaires/fr"

export type Lien = { label: string; href: string }

export function navigation(t: Dictionnaire): Lien[] {
  return [
    { label: t.navigation.accueil, href: "/" },
    { label: t.navigation.modeles, href: "/modeles" },
    { label: t.navigation.prestations, href: "/#prestations" },
    { label: t.navigation.professionnels, href: "/professionnels" },
    { label: t.navigation.commentCaMarche, href: "/#comment-ca-marche" },
  ]
}

export function piedDePage(t: Dictionnaire): { titre: string; liens: Lien[] }[] {
  const p = t.piedDePage
  return [
    {
      titre: p.decouvrir,
      liens: [
        { label: t.navigation.accueil, href: "/" },
        { label: t.navigation.coiffures, href: "/coiffures" },
        { label: t.navigation.ongles, href: "/ongles" },
        { label: t.navigation.maquillage, href: "/maquillage" },
        { label: t.navigation.sourcils, href: "/sourcils" },
        { label: t.navigation.cils, href: "/cils" },
        { label: t.navigation.prestations, href: "/#prestations" },
        { label: t.navigation.professionnels, href: "/professionnels" },
      ],
    },
    {
      titre: p.aide,
      liens: [
        { label: t.navigation.commentCaMarche, href: "/#comment-ca-marche" },
        { label: p.questions, href: "/#questions" },
        { label: p.contact, href: "/contact" },
      ],
    },
    { titre: p.professionnels, liens: [{ label: p.inscriptionPro, href: "/inscription?role=professionnel" }] },
    {
      titre: p.informations,
      liens: [
        { label: p.confidentialite, href: "/confidentialite" },
        { label: p.conditions, href: "/conditions" },
        { label: p.mentions, href: "/mentions-legales" },
      ],
    },
  ]
}

const FORMATS: Record<Langue, string> = { fr: "fr-FR", en: "en-GB" }

function nombre(montant: number, langue: Langue) {
  return new Intl.NumberFormat(FORMATS[langue]).format(montant).replace(/ | /g, " ")
}

/** Montant : `10 000 FCFA` en français, `10,000 FCFA` en anglais. Espaces insécables : il ne se coupe jamais. */
export function fcfa(montant: number, langue: Langue = "fr") {
  return `${nombre(montant, langue)} FCFA`
}

/** Fourchette de prix : `8 000 – 15 000 FCFA`. */
export function fourchetteFcfa(min: number, max: number, langue: Langue = "fr") {
  return `${nombre(min, langue)} – ${fcfa(max, langue)}`
}
