/* Liens et textes communs à tout le site. */

export const SITE = {
  nom: "Mostyle",
  phrase: "Voyez la coiffure sur vous, puis trouvez qui sait la réaliser.",
  description:
    "Essayez une coiffure sur votre photo, puis trouvez un coiffeur, un barbier, une manucure ou une esthéticienne, en salon ou à domicile. Lancement prévu au Cameroun.",
} as const

export type Lien = { label: string; href: string }

export const NAVIGATION: Lien[] = [
  { label: "Accueil", href: "/" },
  { label: "Coiffures", href: "/#coiffures" },
  { label: "Univers", href: "/#univers" },
  { label: "Professionnels", href: "/#professionnels" },
  { label: "Comment ça marche", href: "/#comment-ca-marche" },
]

export const PIED_DE_PAGE: { titre: string; liens: Lien[] }[] = [
  {
    titre: "Découvrir",
    liens: [
      { label: "Accueil", href: "/" },
      { label: "Coiffures", href: "/coiffures" },
      { label: "Univers", href: "/#univers" },
      { label: "Professionnels", href: "/professionnels" },
    ],
  },
  {
    titre: "Aide",
    liens: [
      { label: "Comment ça marche", href: "/#comment-ca-marche" },
      { label: "Questions fréquentes", href: "/#questions" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    titre: "Professionnels",
    liens: [{ label: "Inscription professionnel", href: "/inscription?role=professionnel" }],
  },
  {
    titre: "Informations",
    liens: [
      { label: "Confidentialité", href: "/confidentialite" },
      { label: "Conditions d'utilisation", href: "/conditions" },
      { label: "Mentions légales", href: "/mentions-legales" },
    ],
  },
]

/** Format des montants : `10 000 FCFA` (espace fine insécable entre les milliers). */
export function fcfa(montant: number) {
  return `${new Intl.NumberFormat("fr-FR").format(montant).replace(/ | /g, " ")} FCFA`
}
