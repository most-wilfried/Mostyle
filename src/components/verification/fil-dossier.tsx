"use client"

import { useState, useTransition } from "react"
import { BadgeCheckIcon, CircleAlertIcon, LoaderCircleIcon, SendIcon, XCircleIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useLangue } from "@/i18n/client"
import { cn } from "@/lib/utils"

export type MessageDossierFil = { id: string; equipe: boolean; type: string; texte: string; creeLe: string }

type Action = { libelle: string; principale?: boolean; envoyer: (texte: string) => Promise<{ erreur?: string }> }

/*
 * Discussion du dossier de vérification entre le ou la pro et l'équipe.
 * `cote` dit qui lit : ses propres messages sont à droite.
 */
export function FilDossier({ messages, cote, nomPro, actions }: { messages: MessageDossierFil[]; cote: "pro" | "equipe"; nomPro: string; actions: Action[] }) {
  const { langue, t } = useLangue()
  const v = t.verification
  const [texte, setTexte] = useState("")
  const [erreur, setErreur] = useState<string | null>(null)
  const [enCours, demarrer] = useTransition()
  const quand = (iso: string) =>
    new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Douala" }).format(new Date(iso))

  function agir(a: Action) {
    demarrer(async () => {
      try {
        const r = await a.envoyer(texte)
        if (r.erreur) return setErreur(v.erreurs[r.erreur as keyof typeof v.erreurs] ?? v.erreurs.reseau)
        setTexte("")
        setErreur(null)
      } catch {
        setErreur(v.erreurs.reseau)
      }
    })
  }

  return (
    <div>
      {messages.length === 0 ? (
        <p className="text-[0.9375rem] text-muted-foreground">{v.aucunMessage}</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {messages.map((m) => {
            const moi = (cote === "equipe") === m.equipe
            const auteur = m.equipe ? v.equipe : cote === "pro" ? v.vous : nomPro
            if (m.type === "envoye" || m.type === "valide") {
              return (
                <li key={m.id} className="text-center text-[0.8125rem] text-muted-foreground">
                  {m.type === "valide" && <BadgeCheckIcon aria-hidden="true" className="mr-1 inline size-4 text-mint-strong" />}
                  <span className="font-semibold">{m.type === "valide" ? v.equipe : auteur}</span> · {m.type === "valide" ? v.evenements.valide.replace("{numero}", m.texte) : v.evenements.envoye} · {quand(m.creeLe)}
                </li>
              )
            }
            const special = m.type === "complement" || m.type === "refuse"
            return (
              <li key={m.id} className={cn("flex", moi ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-2.5 sm:max-w-[70%]",
                    special ? "border border-rose bg-rose-soft" : moi ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md border border-border bg-card",
                  )}
                >
                  <p className="text-[0.8125rem] font-semibold">
                    {m.type === "complement" && <CircleAlertIcon aria-hidden="true" className="mr-1 inline size-4" />}
                    {m.type === "refuse" && <XCircleIcon aria-hidden="true" className="mr-1 inline size-4" />}
                    {auteur}
                    {special && ` · ${m.type === "complement" ? v.evenements.complement : v.evenements.refuse}`}
                  </p>
                  <p className="mt-0.5 text-[0.9375rem] break-words whitespace-pre-wrap">{m.texte}</p>
                  <p className={cn("mt-1 text-right text-[0.8125rem]", moi && !special ? "text-primary-foreground/75" : "text-muted-foreground")}>{quand(m.creeLe)}</p>
                </div>
              </li>
            )
          })}
        </ol>
      )}
      <div className="mt-4 space-y-2 border-t border-border pt-4">
        <label htmlFor="message-dossier" className="text-[0.9375rem] font-semibold">
          {v.ecrire}
        </label>
        <textarea
          id="message-dossier"
          rows={3}
          maxLength={2000}
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
          className="w-full rounded-lg border border-input bg-card px-4 py-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20"
        />
        {erreur && (
          <p role="alert" className="text-[0.875rem] font-medium text-destructive">
            {erreur}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {actions.map((a) => (
            <Button key={a.libelle} type="button" variant={a.principale ? "default" : "outline"} disabled={enCours} onClick={() => agir(a)}>
              {enCours ? <LoaderCircleIcon aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : a.principale && <SendIcon aria-hidden="true" />}
              {a.libelle}
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}
