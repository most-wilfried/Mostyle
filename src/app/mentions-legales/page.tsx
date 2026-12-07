import type { Metadata } from "next"

import { PageLegale } from "@/components/site/page-legale"

export const metadata: Metadata = { title: "Mentions légales" }

export default function PageMentionsLegales() {
  return (
    <PageLegale
      titre="Mentions légales"
      sections={[
        { titre: "Éditeur du site", texte: "À compléter : nom de la structure, forme juridique, adresse, contact." },
        { titre: "Hébergement", texte: "À compléter : nom et adresse de l'hébergeur." },
        { titre: "Propriété intellectuelle", texte: "À compléter : logo, textes et illustrations de Mostyle." },
      ]}
    />
  )
}
