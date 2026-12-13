import { notFound } from "next/navigation"

/* Toute adresse inconnue affiche la page 404 du site, dans la bonne langue. */
export function generateStaticParams() {
  return [{ reste: ["introuvable"] }]
}

/* Cette page affiche toujours la 404 : rien à vérifier pour la navigation instantanée. */
export const instant = false

export default function AdresseInconnue() {
  notFound()
}
