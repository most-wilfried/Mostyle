/*
 * Profils d'exemple, entièrement fictifs. Ils sont signalés comme tels
 * sur le site et seront retirés avant l'ouverture au public.
 */

import type { Coiffure, Fond, Teinte } from "@/components/illustrations/portrait"

export type Metier = "Coiffure" | "Barbier" | "Manucure" | "Esthétique"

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
  avatar: { teinte: Teinte; coiffure: Coiffure; fond: Fond; barbe?: boolean }
}

export const PROFESSIONNELS: ProfessionnelExemple[] = [
  {
    id: "studio-awa",
    nom: "Studio Awa",
    metier: "Coiffure",
    ville: "Douala",
    quartier: "Bonapriso",
    specialite: "Tresses, vanilles et nattes collées",
    prestation: "Box braids, taille moyenne",
    mainOeuvre: 10000,
    prix: "discutable",
    domicile: true,
    avatar: { teinte: "caramel", coiffure: "box-braids", fond: "rose-soft" },
  },
  {
    id: "kevin-barber",
    nom: "Kévin Barber",
    metier: "Barbier",
    ville: "Douala",
    quartier: "Akwa",
    specialite: "Dégradés, contours et barbe",
    prestation: "Dégradé américain",
    mainOeuvre: 2000,
    prix: "fixe",
    domicile: false,
    avatar: { teinte: "brune", coiffure: "degrade", fond: "sky", barbe: true },
  },
  {
    id: "nails-by-grace",
    nom: "Nails by Grâce",
    metier: "Manucure",
    ville: "Yaoundé",
    quartier: "Bastos",
    specialite: "Gel, capsules et nail art",
    prestation: "Pose gel, mains",
    mainOeuvre: 7000,
    prix: "fixe",
    domicile: true,
    avatar: { teinte: "miel", coiffure: "chignon", fond: "mint" },
  },
  {
    id: "maison-nadege",
    nom: "Maison Nadège",
    metier: "Coiffure",
    ville: "Yaoundé",
    quartier: "Mvog-Mbi",
    specialite: "Cheveux naturels et soins",
    prestation: "Afro naturel, mise en forme",
    mainOeuvre: 3000,
    prix: "discutable",
    domicile: false,
    avatar: { teinte: "ebene", coiffure: "afro-volume", fond: "primary" },
  },
  {
    id: "salon-ndolo",
    nom: "Salon Ndolo",
    metier: "Barbier",
    ville: "Douala",
    quartier: "Bonamoussadi",
    specialite: "Waves, twists et locks",
    prestation: "Twists courts",
    mainOeuvre: 4000,
    prix: "discutable",
    domicile: true,
    avatar: { teinte: "ebene", coiffure: "twists-homme", fond: "rose" },
  },
  {
    id: "eclat-esthetique",
    nom: "Éclat Esthétique",
    metier: "Esthétique",
    ville: "Douala",
    quartier: "Bali",
    specialite: "Soins du visage et sourcils",
    prestation: "Soin du visage, 45 min",
    mainOeuvre: 8000,
    prix: "fixe",
    domicile: false,
    avatar: { teinte: "brune", coiffure: "naturel-attache", fond: "sky" },
  },
]
