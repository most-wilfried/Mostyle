/*
 * Profils d'exemple, entièrement fictifs. Ils sont signalés comme tels
 * sur le site et seront retirés avant l'ouverture au public.
 */

import type { Coiffure, Fond, Teinte } from "@/components/illustrations/portrait"
import type { Deplacement, Service } from "@/data/services"
import type { Clientele } from "@/lib/validation"
import type { Langue } from "@/i18n/config"

export type ProfessionnelExemple = {
  id: string
  nom: string
  /** Prestations proposées (plusieurs possibles), la première est la principale. */
  services: Service[]
  /** Au salon, à domicile, ou les deux. */
  deplacement: Deplacement
  /** Genre du professionnel et clientèle servie : servent aux suggestions. */
  genre: "homme" | "femme"
  clientele: Clientele
  ville: string
  quartier: string
  /** Position approximative (centre du quartier), pour trier par distance. */
  position: { lat: number; lng: number }
  specialite: string
  prestation: string
  mainOeuvre: number
  prix: "fixe" | "discutable"
  /** Textes en anglais. */
  en: { specialite: string; prestation: string }
  avatar: { teinte: Teinte; coiffure: Coiffure; fond: Fond; barbe?: boolean }
}

export const PROFESSIONNELS: ProfessionnelExemple[] = [
  {
    id: "studio-awa",
    nom: "Studio Awa",
    services: ["coiffure"],
    deplacement: "les-deux",
    genre: "femme",
    clientele: "tous",
    ville: "Douala",
    quartier: "Bonapriso",
    position: { lat: 4.0297, lng: 9.6936 },
    specialite: "Tresses, vanilles et nattes collées",
    prestation: "Box braids, taille moyenne",
    mainOeuvre: 10000,
    prix: "discutable",
    en: { specialite: "Braids, twists and cornrows", prestation: "Box braids, medium size" },
    avatar: { teinte: "caramel", coiffure: "box-braids", fond: "rose-soft" },
  },
  {
    id: "kevin-barber",
    nom: "Kévin Barber",
    services: ["barbier", "coiffure"],
    deplacement: "salon",
    genre: "homme",
    clientele: "hommes",
    ville: "Douala",
    quartier: "Akwa",
    position: { lat: 4.0511, lng: 9.7003 },
    specialite: "Dégradés, contours et barbe",
    prestation: "Dégradé américain",
    mainOeuvre: 2000,
    prix: "fixe",
    en: { specialite: "Fades, line-ups and beard", prestation: "Skin fade" },
    avatar: { teinte: "brune", coiffure: "degrade", fond: "sky", barbe: true },
  },
  {
    id: "nails-by-grace",
    nom: "Nails by Grâce",
    services: ["manucure", "ongles", "pedicure"],
    deplacement: "les-deux",
    genre: "femme",
    clientele: "femmes",
    ville: "Yaoundé",
    quartier: "Bastos",
    position: { lat: 3.8960, lng: 11.5130 },
    specialite: "Gel, capsules et nail art",
    prestation: "Pose gel, mains",
    mainOeuvre: 7000,
    prix: "fixe",
    en: { specialite: "Gel, tips and nail art", prestation: "Gel manicure, hands" },
    avatar: { teinte: "miel", coiffure: "chignon", fond: "mint" },
  },
  {
    id: "maison-nadege",
    nom: "Maison Nadège",
    services: ["coiffure", "soins-visage"],
    deplacement: "salon",
    genre: "femme",
    clientele: "femmes",
    ville: "Yaoundé",
    quartier: "Mvog-Mbi",
    position: { lat: 3.8510, lng: 11.5160 },
    specialite: "Cheveux naturels et soins",
    prestation: "Afro naturel, mise en forme",
    mainOeuvre: 3000,
    prix: "discutable",
    en: { specialite: "Natural hair and treatments", prestation: "Natural afro, styling" },
    avatar: { teinte: "ebene", coiffure: "afro-volume", fond: "primary" },
  },
  {
    id: "salon-ndolo",
    nom: "Salon Ndolo",
    services: ["barbier", "coiffure"],
    deplacement: "les-deux",
    genre: "homme",
    clientele: "tous",
    ville: "Douala",
    quartier: "Bonamoussadi",
    position: { lat: 4.0920, lng: 9.7410 },
    specialite: "Waves, twists et locks",
    prestation: "Twists courts",
    mainOeuvre: 4000,
    prix: "discutable",
    en: { specialite: "Waves, twists and locs", prestation: "Short twists" },
    avatar: { teinte: "ebene", coiffure: "twists-homme", fond: "rose" },
  },
  {
    id: "eclat-esthetique",
    nom: "Éclat Esthétique",
    services: ["soins-visage", "epilation", "massage"],
    deplacement: "salon",
    genre: "femme",
    clientele: "tous",
    ville: "Douala",
    quartier: "Bali",
    position: { lat: 4.0405, lng: 9.6975 },
    specialite: "Soins du visage et sourcils",
    prestation: "Soin du visage, 45 min",
    mainOeuvre: 8000,
    prix: "fixe",
    en: { specialite: "Facials and eyebrows", prestation: "Facial, 45 min" },
    avatar: { teinte: "brune", coiffure: "naturel-attache", fond: "sky" },
  },
  {
    id: "pieds-de-reine",
    nom: "Pieds de Reine",
    services: ["pedicure", "manucure"],
    deplacement: "domicile",
    genre: "femme",
    clientele: "tous",
    ville: "Douala",
    quartier: "Makepe",
    position: { lat: 4.0800, lng: 9.7500 },
    specialite: "Pédicure, soin des pieds et vernis, chez vous",
    prestation: "Pédicure complète",
    mainOeuvre: 6000,
    prix: "discutable",
    en: { specialite: "Pedicure, foot care and polish, at your home", prestation: "Full pedicure" },
    avatar: { teinte: "brune", coiffure: "tresse-classique", fond: "mint" },
  },
  {
    id: "sourcils-and-co",
    nom: "Sourcils & Co",
    services: ["microblading", "cils", "maquillage"],
    deplacement: "salon",
    genre: "femme",
    clientele: "femmes",
    ville: "Yaoundé",
    quartier: "Essos",
    position: { lat: 3.8730, lng: 11.5400 },
    specialite: "Microblading, rehaussement et extensions de cils",
    prestation: "Microblading, première séance",
    mainOeuvre: 35000,
    prix: "fixe",
    en: { specialite: "Microblading, lash lift and lash extensions", prestation: "Microblading, first session" },
    avatar: { teinte: "caramel", coiffure: "carre", fond: "rose-soft" },
  },
  {
    id: "glow-by-mireille",
    nom: "Glow by Mireille",
    services: ["maquillage", "cils"],
    deplacement: "les-deux",
    genre: "femme",
    clientele: "femmes",
    ville: "Douala",
    quartier: "Bonamoussadi",
    position: { lat: 4.0950, lng: 9.7380 },
    specialite: "Maquillage de mariée, de soirée et shooting",
    prestation: "Maquillage de soirée",
    mainOeuvre: 15000,
    prix: "discutable",
    en: { specialite: "Bridal, evening and photo-shoot make-up", prestation: "Evening make-up" },
    avatar: { teinte: "ebene", coiffure: "longs-lisses", fond: "primary" },
  },
]

/** Profils avec leurs textes dans la langue demandée. */
export function professionnelsEn(langue: Langue): ProfessionnelExemple[] {
  if (langue === "fr") return PROFESSIONNELS
  return PROFESSIONNELS.map((p) => ({ ...p, specialite: p.en.specialite, prestation: p.en.prestation }))
}

/** Distance à vol d'oiseau en kilomètres (formule de haversine). */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = (d: number) => (d * Math.PI) / 180
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

/** Centres-villes, quand la personne préfère ne pas partager sa position. */
export const VILLES = {
  douala: { nom: "Douala", position: { lat: 4.0511, lng: 9.7679 } },
  yaounde: { nom: "Yaoundé", position: { lat: 3.848, lng: 11.5021 } },
} as const

export type Ville = keyof typeof VILLES
