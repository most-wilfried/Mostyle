import { notFound } from "next/navigation"

/* Toute adresse inconnue affiche la page 404 du site, dans la bonne langue. */
export function generateStaticParams() {
  return [{ reste: ["introuvable"] }]
}

export default function AdresseInconnue() {
  notFound()
}
