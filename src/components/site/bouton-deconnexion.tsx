"use client"

import { useTransition } from "react"
import { LoaderCircleIcon, LogOutIcon } from "lucide-react"

import { seDeconnecter } from "@/app/actions/comptes"
import { Button } from "@/components/ui/button"
import { useLangue } from "@/i18n/client"

/* Déconnexion, puis rechargement complet de l'accueil (l'en-tête relit la session). */
export function BoutonDeconnexion({ className, variant = "ghost", size }: { className?: string; variant?: "ghost" | "outline"; size?: "lg" }) {
  const { langue, t } = useLangue()
  const [enCours, demarrer] = useTransition()
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      disabled={enCours}
      onClick={() =>
        demarrer(async () => {
          const r = await seDeconnecter(langue)
          if (r.cible) window.location.assign(r.cible)
        })
      }
    >
      {enCours ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : <LogOutIcon aria-hidden="true" />}
      {t.site.deconnexion}
    </Button>
  )
}
