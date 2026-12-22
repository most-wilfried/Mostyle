/*
 * Soins sans essai sur photo : soins du visage, épilation, massage, et la pédicure.
 * Ce ne sont pas des styles à essayer : chaque photo mène aux professionnel(le)s qui font ce soin.
 * Photos sous licence Pixabay (src/data/photos-beaute.json, clés « soins/… », fichiers dans public/beaute/soins/).
 */
import PHOTOS from "./photos-beaute.json"
import type { PhotoBeaute } from "./beaute"
import type { Service, Specialite } from "./services"

export type Soin = {
  slug: string
  service: Service
  specialite?: Specialite
  nom: string
  resume: string
  en: { nom: string; resume: string }
  photo: PhotoBeaute
}

type SansPhoto = Omit<Soin, "photo">

const LISTE: SansPhoto[] = [
  {
    slug: "soin-visage-salon",
    service: "soins-visage",
    specialite: "nettoyage-visage",
    nom: "Soin du visage en institut",
    resume: "Nettoyage, masque et hydratation, allongé(e) au calme.",
    en: { nom: "Salon facial", resume: "Cleansing, mask and moisturising, lying down in a quiet room." },
  },
  {
    slug: "masque-visage",
    service: "soins-visage",
    specialite: "soin-acne",
    nom: "Masque purifiant",
    resume: "Masque au charbon pour les peaux à imperfections.",
    en: { nom: "Purifying mask", resume: "Charcoal mask for blemish-prone skin." },
  },
  {
    slug: "massage-visage",
    service: "soins-visage",
    specialite: "hydratation",
    nom: "Massage du visage",
    resume: "Gestes doux pour détendre les traits et donner de l'éclat.",
    en: { nom: "Face massage", resume: "Gentle strokes to relax the face and bring back glow." },
  },
  {
    slug: "epilation-sourcils",
    service: "epilation",
    specialite: "epilation-fil",
    nom: "Épilation des sourcils",
    resume: "Une ligne de sourcils nette, au fil ou à la pince.",
    en: { nom: "Eyebrow shaping", resume: "A clean brow line, by thread or tweezers." },
  },
  {
    slug: "epilation-cire",
    service: "epilation",
    specialite: "epilation-cire",
    nom: "Épilation à la cire",
    resume: "Jambes, aisselles, maillot : une peau lisse plusieurs semaines.",
    en: { nom: "Waxing", resume: "Legs, underarms, bikini line: smooth skin for weeks." },
  },
  {
    slug: "massage-dos",
    service: "massage",
    specialite: "massage-relaxant",
    nom: "Massage relaxant",
    resume: "Dos et épaules dénoués, à l'huile chaude.",
    en: { nom: "Relaxing massage", resume: "Back and shoulders loosened with warm oil." },
  },
  {
    slug: "massage-pierres",
    service: "massage",
    specialite: "massage-relaxant",
    nom: "Massage aux pierres chaudes",
    resume: "La chaleur des pierres détend les muscles en profondeur.",
    en: { nom: "Hot stone massage", resume: "Warm stones relax the muscles deeply." },
  },
  {
    slug: "massage-epaules",
    service: "massage",
    specialite: "massage-sportif",
    nom: "Nuque et épaules",
    resume: "Pour les tensions du travail ou du sport.",
    en: { nom: "Neck and shoulders", resume: "For tension from work or sport." },
  },
  {
    slug: "pedicure",
    service: "pedicure",
    specialite: "vernis-pieds",
    nom: "Pédicure",
    resume: "Bain, soin des pieds et vernis.",
    en: { nom: "Pedicure", resume: "Foot bath, foot care and polish." },
  },
]

const PHOTOS_SOINS = PHOTOS as Record<string, PhotoBeaute | undefined>

/** Les soins qui ont une photo, dans l'ordre de la liste. */
export const SOINS: Soin[] = LISTE.flatMap((s) => {
  const photo = PHOTOS_SOINS[`soins/${s.slug}`]
  return photo ? [{ ...s, photo }] : []
})

export const soin = (slug: string) => SOINS.find((s) => s.slug === slug) ?? null

export const cheminPhotoSoin = (s: Soin) => `/beaute/soins/${s.photo.fichier}`

/** Lien vers les professionnel(le)s qui font ce soin, spécialistes en premier. */
export const lienSoin = (s: Soin) => `/professionnels?service=${s.service}${s.specialite ? `&specialite=${s.specialite}` : ""}`
