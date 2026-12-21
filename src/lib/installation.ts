"use client"

import { useSyncExternalStore } from "react"

/*
 * Installation de Mostyle sur le téléphone ou l'ordinateur.
 * Chrome et Edge (Android, ordinateur) envoient l'événement « beforeinstallprompt » une seule fois,
 * au chargement : il est capté ici, dès le départ, pour que le bouton puisse l'utiliser plus tard.
 * Safari (iPhone, iPad) n'a pas cet événement : on explique les deux gestes à faire.
 */

type Invite = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> }
export type EtatInstallation = "inconnu" | "invite" | "ios" | "installee" | "indisponible"

/** Adresse du service worker : avec cache seulement pour le site construit (jamais en développement). */
export const ADRESSE_SW = process.env.NODE_ENV === "production" ? "/sw.js?cache=1" : "/sw.js"

let invite: Invite | null = null
let installee = false
let pret = false
const abonnes = new Set<() => void>()
const prevenir = () => abonnes.forEach((f) => f())

export function ecouterInstallation() {
  if (pret || typeof window === "undefined") return
  pret = true
  installee = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault()
    invite = e as Invite
    prevenir()
  })
  window.addEventListener("appinstalled", () => {
    invite = null
    installee = true
    prevenir()
  })
  prevenir()
}

const estIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)

function lire(): EtatInstallation {
  if (!pret) return "inconnu"
  if (installee) return "installee"
  if (invite) return "invite"
  if (estIos()) return "ios"
  return "indisponible"
}

export function useInstallation() {
  const etat = useSyncExternalStore(
    (f) => {
      abonnes.add(f)
      return () => abonnes.delete(f)
    },
    lire,
    () => "inconnu" as EtatInstallation,
  )
  const installer = async () => {
    if (!invite) return false
    const i = invite
    await i.prompt()
    const { outcome } = await i.userChoice
    invite = null
    if (outcome === "accepted") installee = true
    prevenir()
    return outcome === "accepted"
  }
  return { etat, installer }
}
