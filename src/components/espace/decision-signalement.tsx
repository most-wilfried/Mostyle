"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"

import { traiterSignalement } from "@/app/actions/commentaires"
import { Button } from "@/components/ui/button"
import { useLangue } from "@/i18n/client"

/* Décision de l'administrateur sur un commentaire signalé. */
export function DecisionSignalement({ id }: { id: string }) {
  const { t } = useLangue()
  const router = useRouter()
  const [enCours, demarrer] = useTransition()
  const decider = (d: "supprimer" | "conserver") =>
    demarrer(async () => {
      await traiterSignalement(id, d)
      router.refresh()
    })
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="rose" disabled={enCours} onClick={() => decider("supprimer")}>
        {t.espace.supprimerCommentaire}
      </Button>
      <Button size="sm" variant="outline" disabled={enCours} onClick={() => decider("conserver")}>
        {t.espace.conserver}
      </Button>
    </div>
  )
}
