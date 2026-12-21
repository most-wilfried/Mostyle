"use client"

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react"

import { useLangue } from "@/i18n/client"

/*
 * Case « Je ne suis pas un robot » de Cloudflare Turnstile. Le plus souvent, elle se
 * valide toute seule, sans clic. Le jeton obtenu part avec le formulaire (champ antiRobot)
 * et le serveur le fait vérifier. Sans clé publique, rien ne s'affiche (développement).
 */

type Turnstile = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string
  reset: (id: string) => void
  remove: (id: string) => void
}
declare global {
  interface Window {
    turnstile?: Turnstile
  }
}

const CLE = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"

let chargement: Promise<void> | null = null
function chargerScript() {
  chargement ??= new Promise<void>((ok, echec) => {
    if (window.turnstile) return ok()
    const s = document.createElement("script")
    s.src = SCRIPT
    s.async = true
    s.onload = () => ok()
    s.onerror = () => {
      chargement = null
      echec(new Error("turnstile"))
    }
    document.head.appendChild(s)
  })
  return chargement
}

export type AntiRobotRef = { jeton: () => string; reinitialiser: () => void }

export const AntiRobot = forwardRef<AntiRobotRef, { action: string }>(function AntiRobot({ action }, ref) {
  const { langue, t } = useLangue()
  const zone = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)
  const jeton = useRef("")
  const [echec, setEchec] = useState(false)

  useImperativeHandle(ref, () => ({
    jeton: () => jeton.current,
    reinitialiser: () => {
      jeton.current = ""
      if (widget.current && window.turnstile) window.turnstile.reset(widget.current)
    },
  }))

  useEffect(() => {
    if (!CLE || !zone.current) return
    let annule = false
    chargerScript()
      .then(() => {
        if (annule || !zone.current || !window.turnstile) return
        widget.current = window.turnstile.render(zone.current, {
          sitekey: CLE,
          action,
          theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
          language: langue,
          size: "flexible",
          callback: (j: string) => {
            jeton.current = j
            setEchec(false)
          },
          "expired-callback": () => (jeton.current = ""),
          "error-callback": () => {
            jeton.current = ""
            setEchec(true)
          },
        })
      })
      .catch(() => setEchec(true))
    return () => {
      annule = true
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current)
      widget.current = null
    }
  }, [action, langue])

  if (!CLE) return null
  return (
    <div className="space-y-1.5">
      <div ref={zone} aria-label={t.formulaires.antiRobot.libelle} className="min-h-[65px]" />
      {echec && <p className="text-[0.875rem] font-medium text-destructive">{t.formulaires.antiRobot.echec}</p>}
    </div>
  )
})
