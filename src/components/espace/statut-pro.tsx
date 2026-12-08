"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"

import { changerStatutPro } from "@/app/actions/admin"
import { Button } from "@/components/ui/button"
import { useLangue } from "@/i18n/client"

/* Boutons de l'administrateur pour changer l'état d'un profil professionnel. */
export function StatutPro({ id, statut }: { id: string; statut: string }) {
  const { t } = useLangue()
  const e = t.espace
  const router = useRouter()
  const [enCours, demarrer] = useTransition()
  const changer = (s: string) =>
    demarrer(async () => {
      await changerStatutPro(id, s)
      router.refresh()
    })
  return (
    <div className="flex flex-wrap gap-2">
      {statut !== "actif" && (
        <Button size="sm" disabled={enCours} onClick={() => changer("actif")}>
          {e.activer}
        </Button>
      )}
      {statut === "a_verifier" && (
        <Button size="sm" variant="outline" disabled={enCours} onClick={() => changer("refuse")}>
          {e.refuser}
        </Button>
      )}
      {statut === "actif" && (
        <Button size="sm" variant="outline" disabled={enCours} onClick={() => changer("suspendu")}>
          {e.suspendre}
        </Button>
      )}
      {(statut === "suspendu" || statut === "refuse") && (
        <Button size="sm" variant="ghost" disabled={enCours} onClick={() => changer("a_verifier")}>
          {e.remettreAVerifier}
        </Button>
      )}
    </div>
  )
}
