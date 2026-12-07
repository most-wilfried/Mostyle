import type { Metadata } from "next"

import { PageLegale } from "@/components/site/page-legale"

export const metadata: Metadata = { title: "Confidentialité" }

export default function PageConfidentialite() {
  return (
    <PageLegale
      titre="Politique de confidentialité"
      sections={[
        { titre: "Photos d'essai", texte: "À compléter : consentement avant tout envoi, usage limité à l'essai, suppression rapide sauf choix contraire." },
        { titre: "Vérification d'identité", texte: "À compléter : traitement séparé de l'essai, consentement distinct, confié à un prestataire spécialisé." },
        { titre: "Messages du chat", texte: "À compléter : conservation des échanges et consultation par l'équipe seulement en cas de signalement, de litige ou d'alerte de sécurité." },
        { titre: "Vos droits", texte: "À compléter : accès, rectification, suppression, et moyen de nous contacter." },
      ]}
    />
  )
}
