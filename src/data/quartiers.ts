/*
 * Quartiers de Douala et de Yaoundé, avec la position approximative de leur centre.
 * Source : OpenStreetMap (© les contributeurs d'OpenStreetMap, licence ODbL), relevé une seule fois.
 * Sert à placer un(e) professionnel(le) et à trier les résultats par distance,
 * sans service payant de géolocalisation. Ce fichier ne dépend de rien : un script peut l'importer.
 */

export type Point = { lat: number; lng: number }
export type Quartier = { id: string; nom: string } & Point

export const QUARTIERS: Record<"douala" | "yaounde", readonly Quartier[]> = {
  douala: [
    { id: "akwa", nom: "Akwa", lat: 4.0525, lng: 9.6963 },
    { id: "ange-raphael", nom: "Ange Raphaël", lat: 4.0226, lng: 9.7018 },
    { id: "bali", nom: "Bali", lat: 4.04, lng: 9.693 },
    { id: "beedi", nom: "Beedi", lat: 4.0612, lng: 9.7663 },
    { id: "bepanda", nom: "Bépanda", lat: 4.0565, lng: 9.7227 },
    { id: "bessengue", nom: "Bessengue", lat: 4.0292, lng: 9.7966 },
    { id: "bonaberi", nom: "Bonabéri", lat: 4.0822, lng: 9.665 },
    { id: "bonamoussadi", nom: "Bonamoussadi", lat: 4.0944, lng: 9.7394 },
    { id: "bonanjo", nom: "Bonanjo", lat: 4.043, lng: 9.6865 },
    { id: "bonapriso", nom: "Bonapriso", lat: 4.0256, lng: 9.693 },
    { id: "cite-des-palmiers", nom: "Cité des Palmiers", lat: 4.0543, lng: 9.7641 },
    { id: "deido", nom: "Deïdo", lat: 4.0638, lng: 9.7152 },
    { id: "denver", nom: "Denver", lat: 4.0915, lng: 9.7323 },
    { id: "japoma", nom: "Japoma", lat: 4.0323, lng: 9.8227 },
    { id: "logbaba", nom: "Logbaba", lat: 4.0329, lng: 9.7603 },
    { id: "logpom", nom: "Logpom", lat: 4.0769, lng: 9.7712 },
    { id: "makepe", nom: "Makepe", lat: 4.0638, lng: 9.741 },
    { id: "ndog-passi", nom: "Ndog-Passi", lat: 4.0049, lng: 9.755 },
    { id: "ndogbong", nom: "Ndogbong", lat: 4.0645, lng: 9.7521 },
    { id: "ndokoti", nom: "Ndokoti", lat: 4.0434, lng: 9.7437 },
    { id: "new-bell", nom: "New Bell", lat: 4.0315, lng: 9.7058 },
    { id: "nkongmondo", nom: "Nkongmondo", lat: 4.0351, lng: 9.6997 },
    { id: "village", nom: "Village", lat: 4.0118, lng: 9.7294 },
    { id: "yassa", nom: "Yassa", lat: 3.9913, lng: 9.8104 },
  ],
  yaounde: [
    { id: "bastos", nom: "Bastos", lat: 3.894, lng: 11.5109 },
    { id: "biyem-assi", nom: "Biyem-Assi", lat: 3.8405, lng: 11.4865 },
    { id: "briqueterie", nom: "Briqueterie", lat: 3.875, lng: 11.5083 },
    { id: "damas", nom: "Damas", lat: 3.8161, lng: 11.4892 },
    { id: "ekounou", nom: "Ékounou", lat: 3.8416, lng: 11.5341 },
    { id: "elig-essono", nom: "Elig-Essono", lat: 3.8776, lng: 11.523 },
    { id: "emana", nom: "Émana", lat: 3.9328, lng: 11.5223 },
    { id: "essos", nom: "Essos", lat: 3.8759, lng: 11.5435 },
    { id: "etoa-meki", nom: "Etoa-Meki", lat: 3.8815, lng: 11.5279 },
    { id: "etoudi", nom: "Étoudi", lat: 3.915, lng: 11.5253 },
    { id: "melen", nom: "Melen", lat: 3.8646, lng: 11.4964 },
    { id: "mendong", nom: "Mendong", lat: 3.8346, lng: 11.4727 },
    { id: "mimboman", nom: "Mimboman", lat: 3.863, lng: 11.5592 },
    { id: "mokolo", nom: "Mokolo", lat: 3.8756, lng: 11.4984 },
    { id: "mvan", nom: "Mvan", lat: 3.8226, lng: 11.5163 },
    { id: "mvog-ada", nom: "Mvog-Ada", lat: 3.8635, lng: 11.5284 },
    { id: "mvog-mbi", nom: "Mvog-Mbi", lat: 3.8514, lng: 11.5203 },
    { id: "ngoa-ekelle", nom: "Ngoa-Ekellé", lat: 3.8596, lng: 11.5054 },
    { id: "ngousso", nom: "Ngousso", lat: 3.9026, lng: 11.5491 },
    { id: "nkolbisson", nom: "Nkolbisson", lat: 3.8746, lng: 11.4526 },
    { id: "nkolmesseng", nom: "Nkolmesseng", lat: 3.8869, lng: 11.5633 },
    { id: "nkomo", nom: "Nkomo", lat: 3.8405, lng: 11.5514 },
    { id: "nlongkak", nom: "Nlongkak", lat: 3.887, lng: 11.519 },
    { id: "nsam", nom: "Nsam", lat: 3.829, lng: 11.509 },
    { id: "obili", nom: "Obili", lat: 3.854, lng: 11.4885 },
    { id: "odza", nom: "Odza", lat: 3.7986, lng: 11.5291 },
    { id: "olembe", nom: "Olembé", lat: 3.9469, lng: 11.523 },
    { id: "santa-barbara", nom: "Santa Barbara", lat: 3.9143, lng: 11.5368 },
    { id: "simbock", nom: "Simbock", lat: 3.8099, lng: 11.4762 },
    { id: "tsinga", nom: "Tsinga", lat: 3.8874, lng: 11.4993 },
  ],
}

/** Villes couvertes, avec leur centre (utilisé quand le quartier n'est pas dans la liste). */
export const VILLES = {
  douala: { nom: "Douala", position: { lat: 4.0483, lng: 9.7043 } },
  yaounde: { nom: "Yaoundé", position: { lat: 3.8667, lng: 11.5167 } },
} as const

export type Ville = keyof typeof VILLES

/** Rayon de recherche autour du client : au-delà, on est dans une autre ville. */
export const RAYON_RECHERCHE_KM = 50

/** Choix proposés pour la zone de déplacement à domicile, en km. */
export const RAYONS_KM = [3, 5, 10, 15, 20, 30] as const

export const estVille = (v: unknown): v is Ville => v === "douala" || v === "yaounde"

const sansAccents = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()

/** Ville de la liste à partir d'un nom saisi (« Yaounde », « DOUALA »…), sinon null. */
export function villeDepuisNom(nom: string): Ville | null {
  const n = sansAccents(nom)
  return (Object.keys(VILLES) as Ville[]).find((v) => sansAccents(VILLES[v].nom) === n) ?? null
}

/** Quartier de la liste à partir de son nom saisi, en ignorant accents, tirets et majuscules. */
export function quartierDepuisNom(ville: Ville, nom: string): Quartier | null {
  const n = sansAccents(nom)
  return QUARTIERS[ville].find((q) => sansAccents(q.nom) === n) ?? null
}

/**
 * Position approximative d'après la ville et le quartier saisis : le centre du quartier,
 * sinon le centre de la ville, sinon null (ville hors liste).
 */
export function positionApprochee(ville: string, quartier: string): Point | null {
  const v = villeDepuisNom(ville)
  if (!v) return null
  const q = quartierDepuisNom(v, quartier)
  return q ? { lat: q.lat, lng: q.lng } : { ...VILLES[v].position }
}

/** Distance à vol d'oiseau en kilomètres (formule de haversine). */
export function distanceKm(a: Point, b: Point) {
  const rad = (d: number) => (d * Math.PI) / 180
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

/** Arrondit une position à environ 1 km (2 décimales), pour ne pas transmettre la position exacte. */
export const arrondir = (p: Point): Point => ({ lat: Math.round(p.lat * 100) / 100, lng: Math.round(p.lng * 100) / 100 })

/** Le point est-il plausible pour le Cameroun ? (évite les valeurs fantaisistes dans l'adresse) */
export const auCameroun = (p: Point) => p.lat >= 1.6 && p.lat <= 13.1 && p.lng >= 8.4 && p.lng <= 16.2

/** D'où mesurer les distances : position du client (arrondie), quartier choisi ou centre-ville. */
export type Origine = { point: Point; source: "position" | "quartier" | "ville"; ville?: Ville; quartier?: Quartier }

/**
 * Lit l'origine dans l'adresse de la page : ?pres=lat,lng (déjà arrondie à 1 km),
 * sinon ?ville=douala&quartier=akwa, sinon ?ville=douala.
 */
export function origineDepuisParams(lire: (cle: string) => string | null | undefined): Origine | null {
  const pres = lire("pres")
  if (pres) {
    const [lat, lng] = pres.split(",").map(Number)
    if (Number.isFinite(lat) && Number.isFinite(lng) && auCameroun({ lat, lng })) return { point: arrondir({ lat, lng }), source: "position" }
  }
  const v = lire("ville")
  if (!estVille(v)) return null
  const q = QUARTIERS[v].find((x) => x.id === lire("quartier"))
  return q ? { point: { lat: q.lat, lng: q.lng }, source: "quartier", ville: v, quartier: q } : { point: { ...VILLES[v].position }, source: "ville", ville: v }
}

/** Distance affichée : « moins de 1 km », puis par demi-kilomètre jusqu'à 10 km, puis au kilomètre. */
export function distanceAffichee(km: number): number | null {
  if (km < 1) return null
  return km < 10 ? Math.round(km * 2) / 2 : Math.round(km)
}

/** Où la personne veut être servie (?lieu= dans l'adresse). */
export type Lieu = "salon" | "domicile" | "partout"
export const lireLieu = (v: string | null | undefined): Lieu => (v === "salon" || v === "domicile" ? v : "partout")

/** Texte de distance : « à moins de 1 km », « à 2,5 km », « à 12 km ». */
export function texteDistance(km: number, langue: "fr" | "en", textes: { aKm: string; moinsDeKm: string }) {
  const d = distanceAffichee(km)
  return d === null ? textes.moinsDeKm : textes.aKm.replace("{km}", d.toLocaleString(langue === "fr" ? "fr-FR" : "en-GB"))
}
