"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

/* Paiement en attente : redemande l'état toutes les 6 secondes, pendant 5 minutes au plus. */
export function ActualisationAuto() {
  const router = useRouter()
  useEffect(() => {
    const debut = Date.now()
    const id = window.setInterval(() => {
      if (Date.now() - debut > 5 * 60_000) return window.clearInterval(id)
      if (document.visibilityState === "visible") router.refresh()
    }, 6000)
    return () => window.clearInterval(id)
  }, [router])
  return null
}
