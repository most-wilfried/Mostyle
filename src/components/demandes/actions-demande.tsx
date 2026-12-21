"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { AlertDialog } from "radix-ui"
import { LoaderCircleIcon, MessageCircleIcon } from "lucide-react"

import { fermerDemande, repondreDemande } from "@/app/actions/demandes"
import { Button } from "@/components/ui/button"
import { lien } from "@/i18n/config"
import { useLangue } from "@/i18n/client"

/** « Répondre » : la demande passe en discussion, puis la conversation s'ouvre. */
export function BoutonRepondre({ id, libelle }: { id: string; libelle?: string }) {
  const { langue, t } = useLangue()
  const router = useRouter()
  const [enCours, demarrer] = useTransition()
  return (
    <Button
      type="button"
      disabled={enCours}
      onClick={() =>
        demarrer(async () => {
          const r = await repondreDemande(id)
          if (r.conversationId) router.push(lien(langue, `/messages/${r.conversationId}`))
        })
      }
    >
      {enCours ? <LoaderCircleIcon aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : <MessageCircleIcon aria-hidden="true" />}
      {libelle ?? t.demande.repondre}
    </Button>
  )
}

/** « Refuser » (pro) ou « Annuler la demande » (client), avec une confirmation. */
export function BoutonFermer({ id, role, nom }: { id: string; role: "pro" | "client"; nom: string }) {
  const { t } = useLangue()
  const dm = t.demande
  const router = useRouter()
  const [ouvert, setOuvert] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [enCours, demarrer] = useTransition()
  const libelle = role === "pro" ? dm.refuser : dm.annuler
  return (
    <AlertDialog.Root open={ouvert} onOpenChange={setOuvert}>
      <AlertDialog.Trigger asChild>
        <Button type="button" variant="outline">
          {libelle}
        </Button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-[60] bg-foreground/25 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-soft data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none">
          <AlertDialog.Title className="text-lg font-bold">{role === "pro" ? dm.refuserTitre : dm.annulerTitre}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-[0.9375rem] text-muted-foreground">
            {(role === "pro" ? dm.refuserTexte : dm.annulerTexte).replace("{nom}", nom)}
          </AlertDialog.Description>
          {erreur && (
            <p role="alert" className="mt-3 text-[0.875rem] font-medium text-destructive">
              {erreur}
            </p>
          )}
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <AlertDialog.Cancel asChild>
              <Button type="button" variant="outline">
                {dm.garder}
              </Button>
            </AlertDialog.Cancel>
            <Button
              type="button"
              disabled={enCours}
              onClick={() =>
                demarrer(async () => {
                  const r = await fermerDemande(id)
                  if (r.erreur) return setErreur(dm.erreurs[r.erreur])
                  setOuvert(false)
                  router.refresh()
                })
              }
            >
              {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
              {libelle}
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
