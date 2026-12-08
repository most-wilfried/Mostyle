"use client"

import { useState, useTransition } from "react"
import { HeartHandshakeIcon } from "lucide-react"

import { demanderRealisation } from "@/app/actions/messagerie"
import { Button } from "@/components/ui/button"
import DartSendButton from "@/components/ui/dart-send-button"
import { LienLocal, useLangue } from "@/i18n/client"

/** Moment où l'avion a quitté le bouton : l'envoi part à ce moment-là. */
const DEPART_MS = 1100

type Props = { realisationId: string; nomPro: string; connecte: boolean; cheminRetour: string }

/* « Je veux cette réalisation » : une confirmation courte, puis l'envoi en avion en papier.
   La demande arrive dans la conversation avec le professionnel, qui est prévenu. */
export function DemandeRealisation({ realisationId, nomPro, connecte, cheminRetour }: Props) {
  const { langue, t } = useLangue()
  const p = t.pagePro
  const [ouvert, setOuvert] = useState(false)
  const [envoi, setEnvoi] = useState(false)
  const [, demarrer] = useTransition()

  if (!connecte)
    return (
      <Button asChild size="sm">
        <LienLocal href={`/connexion?suite=${encodeURIComponent(cheminRetour)}`}>
          <HeartHandshakeIcon aria-hidden="true" />
          {p.demander}
        </LienLocal>
      </Button>
    )

  function envoyer() {
    setEnvoi(true)
    window.setTimeout(() => {
      const d = new FormData()
      d.set("realisation", realisationId)
      d.set("langue", langue)
      demarrer(async () => {
        await demanderRealisation(d)
      })
    }, DEPART_MS)
  }

  return (
    <div className="w-full space-y-2">
      <Button size="sm" onClick={() => setOuvert((o) => !o)} aria-expanded={ouvert} disabled={envoi}>
        <HeartHandshakeIcon aria-hidden="true" />
        {p.demander}
      </Button>
      {ouvert && (
        <div className="animate-in space-y-3 rounded-2xl border border-border bg-card p-4 duration-300 fade-in-0 slide-in-from-top-1">
          <p className="text-[0.9375rem]">{p.demande.texte.replace("{nom}", nomPro)}</p>
          <div className="flex flex-wrap items-center gap-3">
            <DartSendButton
              label={p.demande.envoyer}
              sentLabel={p.demande.envoyee}
              ariaLabel={p.demande.aria.replace("{nom}", nomPro)}
              holdMs={6000}
              onSend={envoyer}
            />
            {!envoi && (
              <Button type="button" size="sm" variant="ghost" onClick={() => setOuvert(false)}>
                {p.demande.annuler}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
