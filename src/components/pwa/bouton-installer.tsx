"use client"

import { useState } from "react"
import { Dialog } from "radix-ui"
import { MonitorSmartphoneIcon, ShareIcon, SquarePlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useLangue } from "@/i18n/client"
import { useInstallation } from "@/lib/installation"

/*
 * « Installer l'application ». Visible seulement quand l'installation est possible :
 * Chrome ou Edge (fenêtre d'installation du navigateur) ou iPhone (explication en deux gestes).
 * Caché si l'application est déjà installée ou si le navigateur ne le permet pas.
 */
export function BoutonInstaller({ className, variant = "outline" }: { className?: string; variant?: "outline" | "ghost" }) {
  const { t } = useLangue()
  const i = t.installation
  const { etat, installer } = useInstallation()
  const [aide, setAide] = useState(false)
  if (etat !== "invite" && etat !== "ios") return null
  return (
    <>
      <Button type="button" variant={variant} className={className} onClick={() => (etat === "invite" ? void installer() : setAide(true))}>
        <MonitorSmartphoneIcon aria-hidden="true" />
        {i.bouton}
      </Button>
      <Dialog.Root open={aide} onOpenChange={setAide}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-foreground/25 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-soft data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none">
            <Dialog.Title className="text-lg font-bold">{i.iosTitre}</Dialog.Title>
            <Dialog.Description className="sr-only">{i.texte}</Dialog.Description>
            <ol className="mt-4 space-y-3 text-[0.9375rem]">
              {i.iosEtapes.map((etape, n) => {
                const Icone = n === 0 ? ShareIcon : SquarePlusIcon
                return (
                  <li key={etape} className="flex gap-3">
                    <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sky">
                      <Icone className="size-5" />
                    </span>
                    <span className="pt-1.5">
                      <span className="font-semibold">{n + 1}.</span> {etape}
                    </span>
                  </li>
                )
              })}
            </ol>
            <p className="mt-4 text-[0.875rem] text-muted-foreground">{i.iosNote}</p>
            <Dialog.Close asChild>
              <Button type="button" size="lg" className="mt-5 w-full">
                {i.compris}
              </Button>
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
