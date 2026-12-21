"use client"

import { useState, useTransition, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { AlertDialog } from "radix-ui"
import { BadgeCheckIcon, LoaderCircleIcon, RotateCcwIcon } from "lucide-react"

import { refuserDossier, repondreDossier, rouvrirDossier, validerDossier, type ResultatVerification } from "@/app/actions/verification"
import { FilDossier, type MessageDossierFil } from "@/components/verification/fil-dossier"
import { Button } from "@/components/ui/button"
import { useLangue } from "@/i18n/client"

/** Côté équipe : discussion, demande de complément, validation, refus et réouverture d'un dossier. */
export function DossierEquipe({ dossierId, statut, nomPro, messages }: { dossierId: string; statut: string; nomPro: string; messages: MessageDossierFil[] }) {
  const { t } = useLangue()
  const v = t.verification
  const a = v.admin
  const router = useRouter()

  const apres = (r: ResultatVerification) => {
    if (r.ok) router.refresh()
    return r
  }

  const actions = [
    { libelle: a.repondre, principale: true, envoyer: async (texte: string) => apres(await repondreDossier(dossierId, texte, false)) },
    ...(statut === "envoye" ? [{ libelle: a.complement, envoyer: async (texte: string) => apres(await repondreDossier(dossierId, texte, true)) }] : []),
  ]

  return (
    <div className="space-y-5">
      {(statut === "envoye" || statut === "a_completer" || statut === "refuse") && (
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="text-lg font-bold">{a.decision}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {statut === "envoye" && (
              <Confirmation
                declencheur={
                  <Button type="button">
                    <BadgeCheckIcon aria-hidden="true" />
                    {a.valider}
                  </Button>
                }
                titre={a.validerTitre}
                texte={a.validerTexte.replace("{nom}", nomPro)}
                confirmer={a.valider}
                agir={async () => apres(await validerDossier(dossierId))}
              />
            )}
            {(statut === "envoye" || statut === "a_completer") && (
              <Confirmation
                declencheur={
                  <Button type="button" variant="outline">
                    {a.refuser}
                  </Button>
                }
                titre={a.refuserTitre}
                confirmer={a.confirmerRefus}
                avecMotif
                agir={async (motif) => apres(await refuserDossier(dossierId, motif))}
              />
            )}
            {statut === "refuse" && <BoutonRouvrir dossierId={dossierId} apres={apres} />}
          </div>
          {statut === "envoye" && <p className="mt-3 text-[0.875rem] text-muted-foreground">{a.complementAide}</p>}
        </section>
      )}

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="mb-4 text-lg font-bold">{v.discussion}</h2>
        <FilDossier messages={messages} cote="equipe" nomPro={nomPro} actions={actions} />
      </section>
    </div>
  )
}

function BoutonRouvrir({ dossierId, apres }: { dossierId: string; apres: (r: ResultatVerification) => ResultatVerification }) {
  const { t } = useLangue()
  const [enCours, demarrer] = useTransition()
  return (
    <Button type="button" variant="outline" disabled={enCours} onClick={() => demarrer(async () => void apres(await rouvrirDossier(dossierId)))}>
      {enCours ? <LoaderCircleIcon aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : <RotateCcwIcon aria-hidden="true" />}
      {t.verification.admin.rouvrir}
    </Button>
  )
}

function Confirmation({
  declencheur,
  titre,
  texte,
  confirmer,
  avecMotif,
  agir,
}: {
  declencheur: ReactNode
  titre: string
  texte?: string
  confirmer: string
  avecMotif?: boolean
  agir: (motif: string) => Promise<ResultatVerification>
}) {
  const { t } = useLangue()
  const v = t.verification
  const [ouvert, setOuvert] = useState(false)
  const [motif, setMotif] = useState("")
  const [erreur, setErreur] = useState<string | null>(null)
  const [enCours, demarrer] = useTransition()
  return (
    <AlertDialog.Root
      open={ouvert}
      onOpenChange={(o) => {
        setOuvert(o)
        setErreur(null)
      }}
    >
      <AlertDialog.Trigger asChild>{declencheur}</AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-[60] bg-foreground/25 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-soft data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none">
          <AlertDialog.Title className="text-lg font-bold">{titre}</AlertDialog.Title>
          {texte ? (
            <AlertDialog.Description className="mt-2 text-[0.9375rem] text-muted-foreground">{texte}</AlertDialog.Description>
          ) : (
            <AlertDialog.Description className="sr-only">{titre}</AlertDialog.Description>
          )}
          {avecMotif && (
            <div className="mt-3 space-y-1.5">
              <label htmlFor="motif-refus" className="text-[0.9375rem] font-semibold">
                {v.admin.motif}
              </label>
              <textarea
                id="motif-refus"
                rows={3}
                maxLength={600}
                value={motif}
                onChange={(e) => {
                  setMotif(e.target.value)
                  setErreur(null)
                }}
                className="w-full rounded-lg border border-input bg-card px-4 py-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20"
              />
            </div>
          )}
          {erreur && (
            <p role="alert" className="mt-3 text-[0.875rem] font-medium text-destructive">
              {erreur}
            </p>
          )}
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <AlertDialog.Cancel asChild>
              <Button type="button" variant="outline">
                {v.admin.annuler}
              </Button>
            </AlertDialog.Cancel>
            <Button
              type="button"
              disabled={enCours}
              onClick={() =>
                demarrer(async () => {
                  try {
                    const r = await agir(motif)
                    if (r.erreur) return setErreur(v.erreurs[r.erreur] ?? v.erreurs.reseau)
                    setOuvert(false)
                  } catch {
                    setErreur(v.erreurs.reseau)
                  }
                })
              }
            >
              {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
              {confirmer}
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
