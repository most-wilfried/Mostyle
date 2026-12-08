/*
 * Suggestions de professionnels selon le genre indiqué par le client.
 * - Homme : d'abord les professionnels hommes et les barbiers, puis les professionnelles qui
 *   servent aussi les hommes (tresses, twists…). Ceux qui ne servent que les femmes sont retirés.
 * - Femme : tous ceux qui servent les femmes, sans autre ordre imposé.
 * - Non précisé : tout le monde.
 */
type Profil = { genre: string | null; clientele: string; services: readonly string[] }

export function trierPourGenre<T extends Profil>(profils: T[], genreClient: string | null): T[] {
  if (genreClient === "homme") {
    const score = (p: T) => (p.genre === "homme" ? 3 : 0) + (p.services.includes("barbier") ? 2 : 0) + (p.clientele === "hommes" ? 1 : 0)
    return profils.filter((p) => p.clientele !== "femmes").sort((a, b) => score(b) - score(a))
  }
  if (genreClient === "femme") return profils.filter((p) => p.clientele !== "hommes")
  return profils
}
