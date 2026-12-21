"use client"

import { useState, useTransition } from "react"
import { LoaderCircleIcon, MailIcon } from "lucide-react"

import { envoyerCodeVerification, verifierEmail } from "@/app/actions/codes-email"
import { seDeconnecter } from "@/app/actions/comptes"
import { SaisieCode } from "@/components/formulaires/champ-code"
import { Button } from "@/components/ui/button"
import { useLangue } from "@/i18n/client"

/** Confirmation de l'adresse e-mail : code à 6 chiffres reçu par e-mail. */
export function VerificationEmail({ email, suite, dejaEnvoye }: { email: string; suite: string | null; dejaEnvoye: boolean }) {
  const { langue, t } = useLangue()
  const v = t.codesEmail.verification
  const [envoye, setEnvoye] = useState(dejaEnvoye)
  const [erreur, setErreur] = useState<string | null>(null)
  const [enCours, demarrer] = useTransition()

  if (!envoye) {
    return (
      <div className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <MailIcon aria-hidden="true" className="size-8 text-accent-strong" />
        <p className="text-[0.9375rem]">{v.texteAEnvoyer.replace("{email}", email)}</p>
        {erreur && (
          <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[0.9375rem] font-medium text-destructive">
            {erreur}
          </p>
        )}
        <Button
          type="button"
          size="lg"
          className="w-full"
          disabled={enCours}
          onClick={() =>
            demarrer(async () => {
              const r = await envoyerCodeVerification()
              if (r.erreur) setErreur(t.codesEmail.erreurs[r.erreur as keyof typeof t.codesEmail.erreurs] ?? t.codesEmail.erreurs.serveur)
              else setEnvoye(true)
            })
          }
        >
          {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
          {v.envoyer}
        </Button>
        <Deconnexion />
      </div>
    )
  }

  return (
    <div className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <SaisieCode
        destination={email}
        onVerifier={async (code) => {
          const d = new FormData()
          d.set("code", code)
          d.set("langue", langue)
          if (suite) d.set("suite", suite)
          const r = await verifierEmail(d)
          if (r.ok && r.cible) {
            window.setTimeout(() => window.location.assign(r.cible as string), 700)
            return "ok"
          }
          return r.erreur === "tropDeTentatives" ? "bloque" : "invalide"
        }}
        onRenvoyer={async () => !(await envoyerCodeVerification()).erreur}
      />
      <p className="text-[0.875rem] text-muted-foreground">{v.spam}</p>
      <p className="border-t border-border pt-4 text-[0.875rem] text-muted-foreground">{v.mauvaiseAdresse}</p>
      <Deconnexion />
    </div>
  )
}

function Deconnexion() {
  const { langue, t } = useLangue()
  const [enCours, demarrer] = useTransition()
  return (
    <Button
      type="button"
      variant="ghost"
      className="min-h-11 text-muted-foreground"
      disabled={enCours}
      onClick={() =>
        demarrer(async () => {
          const r = await seDeconnecter(langue)
          if (r.cible) window.location.assign(r.cible)
        })
      }
    >
      {t.codesEmail.verification.deconnexion}
    </Button>
  )
}
