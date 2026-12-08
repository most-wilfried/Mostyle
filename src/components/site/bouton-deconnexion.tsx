"use client"

import { useTransition } from "react"
import { LoaderCircleIcon, LogOutIcon } from "lucide-react"

import { seDeconnecter } from "@/app/actions/comptes"
import { Button } from "@/components/ui/button"
import { useLangue } from "@/i18n/client"

/* Déconnexion, puis rechargement complet de l'accueil (l'en-tête relit la session). */
/** icone : seulement l'icône (barre d'ordinateur), le nom reste lu par les lecteurs d'écran et affiché au survol. */
export function BoutonDeconnexion({ className, variant = "ghost", size, icone = false }: { className?: string; variant?: "ghost" | "outline"; size?: "lg"; icone?: boolean }) {
  const { langue, t } = useLangue()
  const [enCours, demarrer] = useTransition()
  return (
    <Button
      type="button"
      variant={variant}
      size={icone ? "icon" : size}
      className={className}
      title={icone ? t.site.deconnexion : undefined}
      aria-label={icone ? t.site.deconnexion : undefined}
      disabled={enCours}
      onClick={() =>
        demarrer(async () => {
          const r = await seDeconnecter(langue)
          if (r.cible) window.location.assign(r.cible)
        })
      }
    >
      {enCours ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : <LogOutIcon aria-hidden="true" />}
      {!icone && t.site.deconnexion}
    </Button>
  )
}
