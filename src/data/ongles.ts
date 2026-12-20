/*
 * Modèles d'ongles proposés à l'essai. Données d'exemple, sans photo pour l'instant
 * (un cadre « photo à venir » est affiché) : à compléter avec des photos sous licence.
 * `consigne` décrit le modèle au service de retouche, en anglais.
 */
export type ModeleOngles = {
  slug: string
  nom: string
  resume: string
  en: { nom: string; resume: string }
  consigne: string
  /** Pose d'ongles (capsules, gel allongé) : l'ongle peut dépasser du bout du doigt. */
  allonge?: boolean
}

export const MODELES_ONGLES: ModeleOngles[] = [
  {
    slug: "nude-naturel",
    nom: "Nude naturel",
    resume: "Vernis beige rosé brillant, ongles courts.",
    en: { nom: "Natural nude", resume: "Glossy pinkish beige polish, short nails." },
    consigne: "glossy nude pinkish-beige nail polish, smooth even coat, natural short length",
  },
  {
    slug: "rouge-classique",
    nom: "Rouge classique",
    resume: "Rouge profond et brillant.",
    en: { nom: "Classic red", resume: "Deep, glossy red." },
    consigne: "glossy deep classic red nail polish, smooth even coat",
  },
  {
    slug: "french-manucure",
    nom: "French manucure",
    resume: "Base rose pâle, bout blanc net.",
    en: { nom: "French manicure", resume: "Pale pink base, clean white tip." },
    consigne: "French manicure: sheer pale pink base with a clean thin white tip on each nail, glossy",
  },
  {
    slug: "baby-boomer",
    nom: "Baby boomer",
    resume: "Dégradé doux du rose au blanc.",
    en: { nom: "Baby boomer", resume: "Soft fade from pink to white." },
    consigne: "baby boomer ombré nails: soft vertical fade from pale pink at the base to milky white at the tip, glossy",
  },
  {
    slug: "rose-pastel",
    nom: "Rose pastel",
    resume: "Rose tendre, finition brillante.",
    en: { nom: "Pastel pink", resume: "Soft pink, glossy finish." },
    consigne: "glossy soft pastel pink nail polish, smooth even coat",
  },
  {
    slug: "noir-mat",
    nom: "Noir mat",
    resume: "Noir profond, finition mate.",
    en: { nom: "Matte black", resume: "Deep black, matte finish." },
    consigne: "matte deep black nail polish, smooth even coat without shine",
  },
  {
    slug: "chrome-miroir",
    nom: "Chrome miroir",
    resume: "Effet métal argenté, reflets miroir.",
    en: { nom: "Mirror chrome", resume: "Silver metal effect, mirror shine." },
    consigne: "silver mirror chrome nails with metallic reflections",
  },
  {
    slug: "paillettes-dorees",
    nom: "Paillettes dorées",
    resume: "Paillettes or sur fond nude.",
    en: { nom: "Gold glitter", resume: "Gold glitter on a nude base." },
    consigne: "fine gold glitter nail polish over a nude base, sparkling, glossy top coat",
  },
  {
    slug: "nail-art-fleurs",
    nom: "Nail art fleurs",
    resume: "Petites fleurs blanches sur fond nude.",
    en: { nom: "Flower nail art", resume: "Small white flowers on a nude base." },
    consigne: "nude glossy base with small delicate white five-petal flowers with a yellow centre painted on each nail",
  },
  {
    slug: "capsules-amande",
    nom: "Capsules amande",
    resume: "Pose d'ongles longs en amande, vernis nude.",
    en: { nom: "Almond extensions", resume: "Long almond-shaped extensions, nude polish." },
    consigne: "long almond-shaped nail extensions extending past the fingertips, glossy nude pink polish",
    allonge: true,
  },
]

export function modeleOngles(slug: string) {
  return MODELES_ONGLES.find((m) => m.slug === slug) ?? null
}
