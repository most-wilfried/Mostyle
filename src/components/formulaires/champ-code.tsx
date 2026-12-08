"use client"

import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react"
import { CheckIcon, LoaderCircleIcon, RotateCwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useLangue } from "@/i18n/client"
import { cn } from "@/lib/utils"

type ChampProps = {
  id: string
  valeur: string
  onChange: (valeur: string) => void
  /** Appelé quand les six chiffres sont saisis. */
  onComplet?: (code: string) => void
  erreur?: boolean
  /** Code accepté : les cases passent en menthe. */
  valide?: boolean
  desactive?: boolean
  longueur?: number
  /** Identifiant du texte qui décrit le champ (consigne, erreur). */
  decritPar?: string
  /** Libellé du groupe (lu par les lecteurs d'écran). */
  libelleId?: string
}

/* Six cases, chiffres seulement. On peut taper, coller le code entier ou laisser le
   téléphone le proposer (autocomplete « one-time-code ») : les cases se remplissent seules. */
export function ChampCode({ id, valeur, onChange, onComplet, erreur, valide, desactive, longueur = 6, decritPar, libelleId }: ChampProps) {
  const { t } = useLangue()
  const cases = useRef<(HTMLInputElement | null)[]>([])
  const chiffres = Array.from({ length: longueur }, (_, i) => valeur[i] ?? "")

  function ecrire(depuis: number, texte: string) {
    const nouveaux = texte.replace(/\D/g, "")
    if (!nouveaux) return
    const tableau = [...chiffres]
    let i = depuis
    for (const c of nouveaux) {
      if (i >= longueur) break
      tableau[i++] = c
    }
    const suite = tableau.join("").slice(0, longueur)
    onChange(suite)
    cases.current[Math.min(i, longueur - 1)]?.focus()
    if (suite.length === longueur && !tableau.includes("")) onComplet?.(suite)
  }

  function touche(i: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace") {
      e.preventDefault()
      const tableau = [...chiffres]
      if (tableau[i]) tableau[i] = ""
      else if (i > 0) {
        tableau[i - 1] = ""
        cases.current[i - 1]?.focus()
      }
      onChange(tableau.join("").replace(/\s+$/, ""))
    } else if (e.key === "ArrowLeft" && i > 0) {
      e.preventDefault()
      cases.current[i - 1]?.focus()
    } else if (e.key === "ArrowRight" && i < longueur - 1) {
      e.preventDefault()
      cases.current[i + 1]?.focus()
    }
  }

  function coller(i: number, e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault()
    ecrire(i, e.clipboardData.getData("text"))
  }

  return (
    <div role="group" aria-labelledby={libelleId} aria-describedby={decritPar} className={cn("flex w-full max-w-sm items-center gap-1.5 sm:gap-2", erreur && "motion-safe:animate-[secousse_.4s_ease-in-out]")}>
      {chiffres.map((c, i) => (
        <span key={i} className="contents">
          {i === longueur / 2 && <span aria-hidden="true" className="mx-0.5 h-0.5 w-2.5 shrink-0 rounded-full bg-border sm:mx-1" />}
          <input
            ref={(el) => {
              cases.current[i] = el
            }}
            id={i === 0 ? id : undefined}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            maxLength={i === 0 ? longueur : 1}
            value={c}
            disabled={desactive}
            aria-label={t.codeVerification.chiffre.replace("{n}", String(i + 1)).replace("{total}", String(longueur))}
            aria-invalid={erreur || undefined}
            onChange={(e) => ecrire(i, e.target.value.slice(c ? 1 : 0) || e.target.value)}
            onKeyDown={(e) => touche(i, e)}
            onPaste={(e) => coller(i, e)}
            onFocus={(e) => e.target.select()}
            className={cn(
              "h-12 w-0 max-w-14 min-w-0 flex-1 rounded-xl border bg-card text-center text-xl font-bold tabular-nums caret-accent-strong transition-[border-color,background-color,box-shadow,transform] duration-200 outline-none sm:h-14 sm:text-2xl",
              "focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20",
              !valide && "disabled:opacity-60",
              c ? "border-accent-strong/50 bg-sky/50 motion-safe:scale-[1.03]" : "border-input",
              erreur && "border-destructive bg-destructive/5",
              valide && "border-mint-strong/60 bg-mint/60",
            )}
          />
        </span>
      ))}
    </div>
  )
}

export type ResultatSaisie = "ok" | "invalide" | "expire" | "bloque"

type SaisieProps = {
  /** Adresse ou numéro déjà masqué : « j•••@gmail.com ». */
  destination: string
  /** Vérifie le code côté serveur. */
  onVerifier: (code: string) => Promise<ResultatSaisie>
  /** Demande un nouveau code ; false si trop de codes ont été demandés. */
  onRenvoyer: () => Promise<boolean>
  /** Délai avant de pouvoir redemander un code, en secondes. */
  attenteRenvoi?: number
  className?: string
}

/* Bloc complet : consigne, six cases, vérification automatique au sixième chiffre,
   messages d'état et bouton « Renvoyer le code » avec compte à rebours. */
export function SaisieCode({ destination, onVerifier, onRenvoyer, attenteRenvoi = 60, className }: SaisieProps) {
  const { t } = useLangue()
  const c = t.codeVerification
  const [code, setCode] = useState("")
  const [etat, setEtat] = useState<ResultatSaisie | "renvoye" | "trop" | null>(null)
  const [enCours, setEnCours] = useState(false)
  const [essai, setEssai] = useState(0)
  const [reste, setReste] = useState(attenteRenvoi)

  useEffect(() => {
    if (reste <= 0) return
    const minuterie = window.setTimeout(() => setReste((s) => s - 1), 1000)
    return () => window.clearTimeout(minuterie)
  }, [reste])

  async function verifier(saisie = code) {
    if (saisie.length !== 6 || enCours) return
    setEnCours(true)
    const r = await onVerifier(saisie)
    setEnCours(false)
    setEtat(r)
    if (r !== "ok") {
      setEssai((n) => n + 1)
      setCode("")
    }
  }

  async function renvoyer() {
    setEnCours(true)
    const ok = await onRenvoyer()
    setEnCours(false)
    setEtat(ok ? "renvoye" : "trop")
    setCode("")
    if (ok) setReste(attenteRenvoi)
  }

  const reussi = etat === "ok"
  const erreur = etat === "invalide" || etat === "expire" || etat === "bloque" || etat === "trop"
  const message = etat === "renvoye" ? c.renvoye : etat === "trop" ? c.tropDEnvois : etat ? c.resultats[etat] : null

  return (
    <div className={cn("space-y-4", className)}>
      <div className="space-y-1">
        <p id="code-titre" className="text-lg font-bold">
          {c.titre}
        </p>
        <p id="code-consigne" className="text-[0.9375rem] text-muted-foreground">
          {c.texte.replace("{destination}", destination)}
        </p>
      </div>
      <ChampCode
        key={essai}
        id="code-verification"
        valeur={code}
        onChange={(v) => {
          setCode(v)
          if (etat !== "renvoye") setEtat(null)
        }}
        onComplet={(v) => void verifier(v)}
        erreur={erreur}
        valide={reussi}
        desactive={enCours || reussi || etat === "bloque"}
        libelleId="code-titre"
        decritPar={message ? "code-consigne code-etat" : "code-consigne"}
      />
      <p id="code-etat" role={erreur ? "alert" : "status"} className={cn("min-h-6 text-[0.875rem] font-medium", erreur ? "text-destructive" : reussi ? "text-mint-strong" : "text-muted-foreground")}>
        {reussi && <CheckIcon aria-hidden="true" className="mr-1 inline size-4 align-[-3px]" />}
        {message ?? c.aide}
      </p>
      {!reussi && (
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" onClick={() => void verifier()} disabled={code.length !== 6 || enCours || etat === "bloque"}>
            {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
            {enCours ? c.enCours : c.verifier}
          </Button>
          <Button type="button" variant="ghost" onClick={() => void renvoyer()} disabled={reste > 0 || enCours}>
            <RotateCwIcon aria-hidden="true" />
            {reste > 0 ? c.renvoyerDans.replace("{s}", String(reste)) : c.renvoyer}
          </Button>
        </div>
      )}
    </div>
  )
}
