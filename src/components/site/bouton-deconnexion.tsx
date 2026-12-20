"use client"

import { useState, useTransition } from "react"
import { AlertDialog } from "radix-ui"
import { LoaderCircleIcon, LogOutIcon } from "lucide-react"

import { seDeconnecter } from "@/app/actions/comptes"
import { Button } from "@/components/ui/button"
import { useLangue } from "@/i18n/client"

/*
 * Déconnexion, toujours confirmée dans une petite fenêtre (client, professionnel, administrateur),
 * puis rechargement complet de l'accueil (l'en-tête relit la session).
 * « Rester connecté(e) » a le focus à l'ouverture : un appui sur Entrée par erreur ne déconnecte pas.
 */
/** icone : seulement l'icône (barre d'ordinateur), le nom reste lu par les lecteurs d'écran et affiché au survol. */
export function BoutonDeconnexion({ className, variant = "ghost", size, icone = false }: { className?: string; variant?: "ghost" | "outline"; size?: "lg"; icone?: boolean }) {
  const { langue, t } = useLangue()
  const c = t.site.deconnexionConfirmer
  const [ouvert, setOuvert] = useState(false)
  const [enCours, demarrer] = useTransition()
  const deconnecter = () =>
    demarrer(async () => {
      const r = await seDeconnecter(langue)
      if (r.cible) window.location.assign(r.cible)
      else setOuvert(false)
    })
  return (
    <AlertDialog.Root open={ouvert} onOpenChange={(o) => !enCours && setOuvert(o)}>
      <AlertDialog.Trigger asChild>
        <Button
          type="button"
          variant={variant}
          size={icone ? "icon" : size}
          className={className}
          title={icone ? t.site.deconnexion : undefined}
          aria-label={icone ? t.site.deconnexion : undefined}
        >
          <LogOutIcon aria-hidden="true" />
          {!icone && t.site.deconnexion}
        </Button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-[60] bg-foreground/25 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-soft data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none">
          <AlertDialog.Title className="text-lg font-bold">{c.titre}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-[0.9375rem] text-muted-foreground">{c.texte}</AlertDialog.Description>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <AlertDialog.Cancel asChild>
              <Button type="button" variant="outline" size="lg" disabled={enCours}>
                {c.non}
              </Button>
            </AlertDialog.Cancel>
            <Button type="button" size="lg" disabled={enCours} onClick={deconnecter}>
              {enCours ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : <LogOutIcon aria-hidden="true" />}
              {c.oui}
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
