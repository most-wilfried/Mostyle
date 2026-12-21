"use client"

import { useEffect } from "react"

import { ADRESSE_SW, ecouterInstallation } from "@/lib/installation"

/* Monté une fois dans la mise en page : capte l'installation possible et enregistre le service worker. */
export function EnregistrementPwa() {
  useEffect(() => {
    ecouterInstallation()
    if (!window.isSecureContext || !("serviceWorker" in navigator)) return
    const enregistrer = () => navigator.serviceWorker.register(ADRESSE_SW, { scope: "/", updateViaCache: "none" }).catch(() => {})
    if (document.readyState === "complete") enregistrer()
    else window.addEventListener("load", enregistrer, { once: true })
  }, [])
  return null
}
