"use client"

import { useState } from "react"
import { SparklesIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useLangue } from "@/i18n/client"

/* « Essayer sur moi » : annonce l'essai par IA en plusieurs vues (pas encore disponible). */
export function EssayerSurMoi() {
  const { t } = useLangue()
  const [ouvert, setOuvert] = useState(false)
  return (
    <div className="space-y-2">
      <Button size="sm" variant="outline" onClick={() => setOuvert((o) => !o)} aria-expanded={ouvert}>
        <SparklesIcon aria-hidden="true" />
        {t.pagePro.essayerSurMoi}
      </Button>
      {ouvert && (
        <p role="status" className="animate-in rounded-xl bg-secondary px-3.5 py-2.5 text-[0.875rem] text-secondary-foreground duration-300 fade-in-0">
          {t.pagePro.essaiBientot}
        </p>
      )}
    </div>
  )
}
