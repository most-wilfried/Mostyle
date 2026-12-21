"use client"

import { useState, useTransition } from "react"
import { InfoIcon, LoaderCircleIcon } from "lucide-react"

import { connexionGoogle } from "@/app/actions/comptes"

import { useLangue } from "@/i18n/client"

type Fournisseur = "Google" | "Apple" | "Facebook"

/*
 * Logos officiels des services de connexion. Leurs couleurs sont celles des marques
 * (imposées par leurs règles d'usage) : ce ne sont pas des couleurs d'interface.
 */
function Logo({ nom }: { nom: Fournisseur }) {
  if (nom === "Google")
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.94l3.66-2.84z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
      </svg>
    )
  if (nom === "Apple")
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0" fill="currentColor">
        <path d="M16.37 12.68c-.02-2.3 1.88-3.41 1.97-3.47-1.07-1.57-2.74-1.78-3.33-1.8-1.42-.14-2.77.84-3.49.84-.72 0-1.83-.82-3.01-.8-1.55.02-2.98.9-3.78 2.29-1.61 2.8-.41 6.94 1.16 9.21.77 1.11 1.68 2.36 2.88 2.31 1.16-.05 1.6-.75 3-.75s1.79.75 3.01.73c1.25-.02 2.04-1.13 2.8-2.25.88-1.29 1.25-2.54 1.27-2.6-.03-.01-2.44-.94-2.48-3.71zM14.08 5.92c.64-.78 1.07-1.85.95-2.92-.92.04-2.03.61-2.69 1.38-.59.68-1.11 1.77-.97 2.82 1.02.08 2.07-.52 2.71-1.28z" />
      </svg>
    )
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0">
      <path fill="#1877F2" d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07z" />
    </svg>
  )
}

/*
 * Boutons « Continuer avec… ». Google est branché quand ses clés sont dans .env.local
 * (google = true, transmis par la page). Apple et Facebook : un clic explique qu'ils arrivent.
 */
export function ConnexionSociale({ google = false, suite }: { google?: boolean; suite?: string | null }) {
  const { langue, t } = useLangue()
  const s = t.formulaires.social
  const [choisi, setChoisi] = useState<Fournisseur | null>(null)
  const [erreur, setErreur] = useState(false)
  const [enCours, demarrer] = useTransition()

  function cliquer(nom: Fournisseur) {
    setErreur(false)
    if (nom !== "Google" || !google) return setChoisi(nom)
    setChoisi(null)
    demarrer(async () => {
      const r = await connexionGoogle(langue, suite)
      if (r.url) window.location.assign(r.url)
      else setErreur(true)
    })
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 text-[0.875rem] text-muted-foreground" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        {s.ou}
        <span className="h-px flex-1 bg-border" />
      </div>
      <div className="grid grid-cols-1 gap-2">
        {(["Google", "Apple", "Facebook"] as const).map((nom) => (
          <button
            key={nom}
            type="button"
            onClick={() => cliquer(nom)}
            disabled={enCours}
            className="flex min-h-12 items-center justify-center gap-3 rounded-full border border-border bg-card px-4 text-[0.9375rem] font-semibold transition-[background-color,border-color,transform] duration-200 hover:border-input hover:bg-muted focus-visible:ring-4 focus-visible:ring-ring/20 focus-visible:outline-none active:scale-[0.98] disabled:opacity-60"
          >
            {enCours && nom === "Google" ? <LoaderCircleIcon aria-hidden="true" className="size-5 animate-spin motion-reduce:animate-none" /> : <Logo nom={nom} />}
            {enCours && nom === "Google" ? s.enCours : s.continuer.replace("{nom}", nom)}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {erreur && (
          <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-[0.875rem] font-medium text-destructive">
            {s.erreur}
          </p>
        )}
        {choisi && (
          <p key={choisi} className="flex animate-in items-start gap-2 rounded-xl bg-secondary px-3.5 py-2.5 text-[0.875rem] text-secondary-foreground duration-300 fade-in-0 slide-in-from-top-1">
            <InfoIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {s.bientot.replace("{nom}", choisi)}
          </p>
        )}
      </div>
      <p className="text-[0.8125rem] text-muted-foreground">{s.completer}</p>
    </div>
  )
}
