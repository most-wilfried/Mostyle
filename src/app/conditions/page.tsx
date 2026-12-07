import type { Metadata } from "next"

import { PageLegale } from "@/components/site/page-legale"

export const metadata: Metadata = { title: "Conditions d'utilisation" }

export default function PageConditions() {
  return (
    <PageLegale
      titre="Conditions d'utilisation"
      sections={[
        { titre: "Objet du service", texte: "À compléter : mise en relation entre clients et professionnels de la beauté, essai de coiffure par simulation." },
        { titre: "Simulation", texte: "À compléter : le résultat d'un essai est une simulation et ne garantit pas le rendu réel." },
        { titre: "Prix et paiements", texte: "À compléter : prix fixés par les professionnels, acompte, commission, annulation." },
        { titre: "Comportement et signalements", texte: "À compléter : règles de respect, signalement, suspension de compte." },
      ]}
    />
  )
}
