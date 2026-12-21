"use client"

import { useEffect, useState, useTransition } from "react"
import { BellOffIcon, BellRingIcon, LoaderCircleIcon } from "lucide-react"

import { enregistrerAbonnement, supprimerAbonnement } from "@/app/actions/push"
import { Button } from "@/components/ui/button"
import { useLangue } from "@/i18n/client"
import { ADRESSE_SW } from "@/lib/installation"

type Etat = "chargement" | "non-supporte" | "non-securise" | "refuse" | "inactif" | "actif"

const enOctets = (base64: string) => {
  const brut = atob((base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/"))
  return Uint8Array.from(brut, (c) => c.charCodeAt(0))
}

/*
 * Notifications du navigateur (gratuites) : une demande de rendez-vous ou un message
 * s'affiche sur l'appareil, comme pour une application, même site fermé.
 * Nécessite une connexion sécurisée (https, ou localhost pendant le développement).
 */
export function ActiverNotifications() {
  const { t } = useLangue()
  const n = t.notificationsNavigateur
  const [etat, setEtat] = useState<Etat>("chargement")
  const [enCours, demarrer] = useTransition()

  useEffect(() => {
    let annule = false
    async function lire(): Promise<Etat> {
      if (!window.isSecureContext) return "non-securise"
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "non-supporte"
      if (Notification.permission === "denied") return "refuse"
      const enregistrement = await navigator.serviceWorker.register(ADRESSE_SW, { scope: "/", updateViaCache: "none" })
      return (await enregistrement.pushManager.getSubscription()) ? "actif" : "inactif"
    }
    lire()
      .then((e) => !annule && setEtat(e))
      .catch(() => !annule && setEtat("non-supporte"))
    return () => {
      annule = true
    }
  }, [])

  function activer() {
    demarrer(async () => {
      try {
        if ((await Notification.requestPermission()) !== "granted") return setEtat("refuse")
        const enregistrement = await navigator.serviceWorker.ready
        const abonnement = await enregistrement.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: enOctets(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? ""),
        })
        const json = abonnement.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } }
        const appareil = /Android/i.test(navigator.userAgent) ? "Android" : /iPhone|iPad/i.test(navigator.userAgent) ? "iPhone" : "Ordinateur"
        const r = await enregistrerAbonnement(json, appareil)
        setEtat(r.ok ? "actif" : "inactif")
      } catch {
        setEtat("non-supporte")
      }
    })
  }

  function desactiver() {
    demarrer(async () => {
      const abonnement = await (await navigator.serviceWorker.ready).pushManager.getSubscription()
      if (abonnement) {
        await supprimerAbonnement(abonnement.endpoint)
        await abonnement.unsubscribe()
      }
      setEtat("inactif")
    })
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sky">
        {etat === "actif" ? <BellRingIcon aria-hidden="true" className="size-5" /> : <BellOffIcon aria-hidden="true" className="size-5" />}
      </span>
      <div className="flex-1" aria-live="polite">
        <p className="font-bold">{n.titre}</p>
        <p className="text-[0.875rem] text-muted-foreground">{etat === "chargement" ? n.texte : n.etats[etat]}</p>
      </div>
      {etat === "inactif" && (
        <Button onClick={activer} disabled={enCours}>
          {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
          {n.activer}
        </Button>
      )}
      {etat === "actif" && (
        <Button variant="outline" onClick={desactiver} disabled={enCours}>
          {n.desactiver}
        </Button>
      )}
    </div>
  )
}
