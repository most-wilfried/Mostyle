"use client"

import { ScanFaceIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { LienLocal, useLangue } from "@/i18n/client"

/* « Essayer sur moi » : ouvre l'essai avec cette réalisation comme modèle. */
export function EssayerSurMoi({ href }: { href: string }) {
  const { t } = useLangue()
  return (
    <Button asChild size="sm" variant="outline">
      <LienLocal href={href}>
        <ScanFaceIcon aria-hidden="true" />
        {t.pagePro.essayerSurMoi}
      </LienLocal>
    </Button>
  )
}
