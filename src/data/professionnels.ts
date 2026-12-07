/*
 * Profils d'exemple, entièrement fictifs. Ils sont signalés comme tels
 * sur le site et seront retirés avant l'ouverture au public.
 */

import type { Coiffure, Fond, Teinte } from "@/components/illustrations/portrait"
import type { Langue } from "@/i18n/config"

export type Metier = "coiffure" | "barbier" | "manucure" | "esthetique"

export type ProfessionnelExemple = {
  id: string
  nom: string
  metier: Metier
  ville: string
  quartier: string
  specialite: string
  prestation: string
  mainOeuvre: number
  prix: "fixe" | "discutable"
  domicile: boolean
  /** Textes en anglais. */
  en: { specialite: string; prestation: string }
  avatar: { teinte: Teinte; coiffure: Coiffure; fond: Fond; barbe?: boolean }
}

export const PROFESSIONNELS: ProfessionnelExemple[] = [
  {
    id: "studio-awa",
    nom: "Studio Awa",
    metier: "coiffure",
    ville: "Douala",
    quartier: "Bonapriso",
    specialite: "Tresses, vanilles et nattes collées",
    prestation: "Box braids, taille moyenne",
    mainOeuvre: 10000,
    prix: "discutable",
    domicile: true,
    en: { specialite: "Braids, twists and cornrows", prestation: "Box braids, medium size" },
    avatar: { teinte: "caramel", coiffure: "box-braids", fond: "rose-soft" },
  },
  {
    id: "kevin-barber",
    nom: "Kévin Barber",
    metier: "barbier",
    ville: "Douala",
    quartier: "Akwa",
    specialite: "Dégradés, contours et barbe",
    prestation: "Dégradé américain",
    mainOeuvre: 2000,
    prix: "fixe",
    domicile: false,
    en: { specialite: "Fades, line-ups and beard", prestation: "Skin fade" },
    avatar: { teinte: "brune", coiffure: "degrade", fond: "sky", barbe: true },
  },
  {
    id: "nails-by-grace",
    nom: "Nails by Grâce",
    metier: "manucure",
    ville: "Yaoundé",
    quartier: "Bastos",
    specialite: "Gel, capsules et nail art",
    prestation: "Pose gel, mains",
    mainOeuvre: 7000,
    prix: "fixe",
    domicile: true,
    en: { specialite: "Gel, tips and nail art", prestation: "Gel manicure, hands" },
    avatar: { teinte: "miel", coiffure: "chignon", fond: "mint" },
  },
  {
    id: "maison-nadege",
    nom: "Maison Nadège",
    metier: "coiffure",
    ville: "Yaoundé",
    quartier: "Mvog-Mbi",
    specialite: "Cheveux naturels et soins",
    prestation: "Afro naturel, mise en forme",
    mainOeuvre: 3000,
    prix: "discutable",
    domicile: false,
    en: { specialite: "Natural hair and treatments", prestation: "Natural afro, styling" },
    avatar: { teinte: "ebene", coiffure: "afro-volume", fond: "primary" },
  },
  {
    id: "salon-ndolo",
    nom: "Salon Ndolo",
    metier: "barbier",
    ville: "Douala",
    quartier: "Bonamoussadi",
    specialite: "Waves, twists et locks",
    prestation: "Twists courts",
    mainOeuvre: 4000,
    prix: "discutable",
    domicile: true,
    en: { specialite: "Waves, twists and locs", prestation: "Short twists" },
    avatar: { teinte: "ebene", coiffure: "twists-homme", fond: "rose" },
  },
  {
    id: "eclat-esthetique",
    nom: "Éclat Esthétique",
    metier: "esthetique",
    ville: "Douala",
    quartier: "Bali",
    specialite: "Soins du visage et sourcils",
    prestation: "Soin du visage, 45 min",
    mainOeuvre: 8000,
    prix: "fixe",
    domicile: false,
    en: { specialite: "Facials and eyebrows", prestation: "Facial, 45 min" },
    avatar: { teinte: "brune", coiffure: "naturel-attache", fond: "sky" },
  },
]

/** Profils avec leurs textes dans la langue demandée. */
export function professionnelsEn(langue: Langue): ProfessionnelExemple[] {
  if (langue === "fr") return PROFESSIONNELS
  return PROFESSIONNELS.map((p) => ({ ...p, specialite: p.en.specialite, prestation: p.en.prestation }))
}
