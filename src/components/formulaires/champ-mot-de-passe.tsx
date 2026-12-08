"use client"

import { useState } from "react"
import { CheckIcon, EyeIcon, EyeOffIcon, XIcon } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLangue } from "@/i18n/client"
import { INTERDITS_AFFICHES, REGLES, SPECIAUX_AUTORISES, verifierMotDePasse } from "@/lib/mot-de-passe"
import { cn } from "@/lib/utils"

type Props = {
  id: string
  name: string
  label: string
  autoComplete: "new-password" | "current-password"
  valeur: string
  onChange: (valeur: string) => void
  onBlur?: () => void
  erreur?: string
  /** Identifiant d'un texte d'aide lié au champ (la liste des règles, par exemple). */
  decritPar?: string
}

/* Champ de mot de passe avec un bouton pour afficher ou masquer la saisie. */
export function ChampMotDePasse({ id, name, label, autoComplete, valeur, onChange, onBlur, erreur, decritPar }: Props) {
  const { t } = useLangue()
  const [visible, setVisible] = useState(false)
  const decrit = [erreur ? `${id}-erreur` : null, decritPar].filter(Boolean).join(" ") || undefined
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-[0.9375rem] font-semibold">
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          value={valeur}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          aria-invalid={!!erreur}
          aria-describedby={decrit}
          className="pr-12"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? t.formulaires.masquerMotDePasse : t.formulaires.afficherMotDePasse}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-muted-foreground hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/20 focus-visible:outline-none"
        >
          {visible ? <EyeOffIcon aria-hidden="true" className="size-5" /> : <EyeIcon aria-hidden="true" className="size-5" />}
        </button>
      </div>
      {erreur && (
        <p id={`${id}-erreur`} className="text-[0.875rem] font-medium text-destructive">
          {erreur}
        </p>
      )}
    </div>
  )
}

/*
 * Liste des règles, affichée seulement après une première saisie (ou un envoi),
 * puis mise à jour à chaque frappe. Après un envoi, les règles non respectées passent en rouge.
 */
export function ReglesMotDePasse({ id, motDePasse, envoye }: { id: string; motDePasse: string; envoye: boolean }) {
  const { t } = useLangue()
  const r = t.formulaires.regles
  const etat = verifierMotDePasse(motDePasse)
  const textes: Record<(typeof REGLES)[number], string> = {
    longueur: r.longueur,
    majuscule: r.majuscule,
    minuscule: r.minuscule,
    chiffre: r.chiffre,
    special: r.special.replace("{liste}", SPECIAUX_AUTORISES),
    autorises: r.autorises.replace("{liste}", INTERDITS_AFFICHES),
  }
  return (
    <div id={id} aria-live="polite" className="animate-in rounded-xl border border-border bg-card p-3.5 duration-300 fade-in-0 slide-in-from-top-1">
      <p className="text-[0.875rem] font-semibold">{r.titre}</p>
      <ul className="mt-2 space-y-1.5">
        {REGLES.map((regle) => {
          const ok = etat[regle]
          return (
            <li
              key={regle}
              className={cn(
                "flex items-start gap-2 text-[0.875rem] transition-colors duration-200",
                ok ? "text-mint-strong" : envoye ? "text-destructive" : "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,transform] duration-300 ease-(--ease-douce)",
                  ok ? "scale-110 border-mint-strong bg-mint" : "border-current",
                )}
              >
                {ok ? <CheckIcon aria-hidden="true" className="size-3" /> : envoye ? <XIcon aria-hidden="true" className="size-3" /> : null}
              </span>
              <span>
                <span className="sr-only">{ok ? r.respectee : r.nonRespectee}</span>
                {textes[regle]}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
