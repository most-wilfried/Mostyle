"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

/** Envoie chaque page vue au serveur, sans cookie. Les pages d'administration ne sont pas comptées. */
export function MesureAudience() {
  const chemin = usePathname()
  const premier = useRef(true)
  useEffect(() => {
    if (!chemin || /^\/(en\/)?admin(\/|$)/.test(chemin)) return
    const referent = premier.current ? document.referrer : ""
    premier.current = false
    const corps = JSON.stringify({ chemin, referent })
    if (navigator.sendBeacon) navigator.sendBeacon("/api/visite", new Blob([corps], { type: "application/json" }))
    else void fetch("/api/visite", { method: "POST", body: corps, keepalive: true, headers: { "content-type": "application/json" } })
  }, [chemin])
  return null
}
