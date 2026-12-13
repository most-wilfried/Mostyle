"use client"

import { useState, useTransition } from "react"
import { CheckCircle2Icon, LoaderCircleIcon, Trash2Icon } from "lucide-react"

import { repondrePresentation, supprimerEssai } from "@/app/actions/essais"
import { Button } from "@/components/ui/button"
import { useLangue } from "@/i18n/client"

/*
 * Après un essai : la personne dit si on peut l'utiliser pour présenter les coiffures.
 * Non (ou pas de réponse) : suppression dans 30 jours, ou tout de suite si elle le demande.
 */
export function ChoixPresentation({
  essaiId,
  accord,
  compact = false,
  onSupprime,
  onChange,
}: {
  essaiId: string
  accord: boolean | null
  compact?: boolean
  onSupprime?: () => void
  onChange?: () => void
}) {
  const { t } = useLangue()
  const e = t.essaiPhoto
  const [reponse, setReponse] = useState<boolean | null>(accord)
  const [confirmer, setConfirmer] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [enCours, demarrer] = useTransition()

  function repondre(oui: boolean) {
    demarrer(async () => {
      const res = await repondrePresentation(essaiId, oui)
      if (res.erreur) return setErreur(e.erreurs[res.erreur])
      setErreur(null)
      setReponse(oui)
      onChange?.()
    })
  }

  function supprimer() {
    if (!confirmer) return setConfirmer(true)
    demarrer(async () => {
      const res = await supprimerEssai(essaiId)
      if (res.erreur) return setErreur(e.erreurs[res.erreur])
      onSupprime?.()
    })
  }

  return (
    <div className="space-y-3">
      {!compact && (
        <div>
          <p className="font-bold">{e.questionTitre}</p>
          <p className="mt-1 text-[0.9375rem] text-muted-foreground">{e.questionTexte}</p>
        </div>
      )}
      <div role="group" aria-label={compact ? e.changerAvis : e.questionTitre} className="flex flex-wrap gap-2">
        <Button size="sm" variant={reponse === true ? "default" : "outline"} aria-pressed={reponse === true} disabled={enCours} onClick={() => repondre(true)}>
          {e.oui}
        </Button>
        <Button size="sm" variant={reponse === false ? "default" : "outline"} aria-pressed={reponse === false} disabled={enCours} onClick={() => repondre(false)}>
          {e.non}
        </Button>
        {enCours && <LoaderCircleIcon aria-hidden="true" className="size-5 animate-spin self-center text-muted-foreground" />}
      </div>
      {!compact && reponse === true && (
        <p role="status" className="flex animate-in items-start gap-2 text-[0.9375rem] duration-300 fade-in-0">
          <CheckCircle2Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-mint-strong" />
          {e.merciOui}
        </p>
      )}
      {!compact && reponse === false && (
        <p role="status" className="animate-in text-[0.9375rem] duration-300 fade-in-0">
          {e.reponseNon}
        </p>
      )}
      {(compact || reponse === false) && (
        <Button size="sm" variant={confirmer ? "outline" : "ghost"} className="text-destructive" disabled={enCours} onClick={supprimer} onBlur={() => setConfirmer(false)}>
          <Trash2Icon aria-hidden="true" />
          {confirmer ? e.confirmerSuppression : e.supprimerMaintenant}
        </Button>
      )}
      {erreur && (
        <p role="alert" className="text-[0.9375rem] font-medium text-destructive">
          {erreur}
        </p>
      )}
    </div>
  )
}
