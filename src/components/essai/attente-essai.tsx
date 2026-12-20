"use client"

import { useEffect, useRef, useState } from "react"

import { useLangue } from "@/i18n/client"
import { cn } from "@/lib/utils"

/*
 * Écran d'attente pendant la préparation d'un essai.
 * La photo de la personne s'affiche nette, sauf la zone de la tête, en gros pixels qui s'affinent
 * puis se regroupent, dans un cadre de sélection avec ses poignées : la coiffure se construit.
 * Dessous, une barre en petits blocs et l'étape en cours.
 * Aucune couleur en dur : le cadre et la barre suivent le thème (clair ou sombre).
 * Animations coupées si l'appareil les a réduites : les pixels restent fixes.
 */

const BLOCS = 16
/** Part de la hauteur de la photo couverte par la zone de la tête (sans repérage : simple repère visuel). */
const ZONE = { x: 0.2, y: 0.03, l: 0.6, h: 0.25 }
const POIGNEES: Array<[number, number]> = [[0, 0], [50, 0], [100, 0], [0, 50], [100, 50], [0, 100], [50, 100], [100, 100]]
/** Secondes avant de passer à l'étape suivante. */
const ETAPES_SECONDES = [0, 8, 18]

export function AttenteEssai({ photo, coiffure }: { photo: string; coiffure: string }) {
  const { t } = useLangue()
  const a = t.essaiPhoto.attente
  const canvas = useRef<HTMLCanvasElement>(null)
  const bloc = useRef<HTMLDivElement>(null)
  const [secondes, setSecondes] = useState(0)

  // Le bouton d'envoi est en bas du formulaire : l'écran d'attente est ramené en vue.
  useEffect(() => {
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    bloc.current?.scrollIntoView({ block: "start", behavior: reduit ? "auto" : "smooth" })
  }, [])

  // Temps écoulé, pour la barre et l'étape affichée (le serveur ne donne pas d'avancement).
  useEffect(() => {
    const debut = Date.now()
    const id = window.setInterval(() => setSecondes((Date.now() - debut) / 1000), 250)
    return () => window.clearInterval(id)
  }, [])

  // Pixels de la zone de la tête : de gros blocs qui s'affinent, puis se regroupent, en boucle.
  useEffect(() => {
    const c = canvas.current
    const ctx = c?.getContext("2d")
    if (!c || !ctx) return
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const img = new Image()
    const petit = document.createElement("canvas")
    let raf = 0
    let vivant = true

    const dessiner = (ts: number) => {
      if (!vivant) return
      const largeur = c.clientWidth
      const hauteur = c.clientHeight
      // Pas encore affiché (taille nulle) : on attend l'image suivante.
      if (!largeur || !hauteur || !img.width) {
        raf = requestAnimationFrame(dessiner)
        return
      }
      const d = window.devicePixelRatio || 1
      if (c.width !== Math.round(largeur * d)) {
        c.width = Math.round(largeur * d)
        c.height = Math.round(hauteur * d)
      }
      // Photo recadrée comme object-cover.
      const k = Math.max(c.width / img.width, c.height / img.height)
      const sl = c.width / k
      const sh = c.height / k
      const sx = (img.width - sl) / 2
      const sy = (img.height - sh) / 2
      ctx.imageSmoothingEnabled = true
      ctx.drawImage(img, sx, sy, sl, sh, 0, 0, c.width, c.height)

      // Taille des pixels : de 22 à 5 px puis retour, sur environ 3,2 s.
      const cycle = reduit ? 0.5 : (ts / 3200) % 1
      const onde = 0.5 - 0.5 * Math.cos(cycle * Math.PI * 2)
      const taille = Math.max(2, Math.round((5 + onde * 17) * d))
      const zx = Math.round(ZONE.x * c.width)
      const zy = Math.round(ZONE.y * c.height)
      const zl = Math.round(ZONE.l * c.width)
      const zh = Math.round(ZONE.h * c.height)
      petit.width = Math.max(1, Math.round(zl / taille))
      petit.height = Math.max(1, Math.round(zh / taille))
      const p = petit.getContext("2d")
      if (p) {
        p.imageSmoothingEnabled = true
        p.drawImage(c, zx, zy, zl, zh, 0, 0, petit.width, petit.height)
        ctx.imageSmoothingEnabled = false
        ctx.drawImage(petit, 0, 0, petit.width, petit.height, zx, zy, zl, zh)
      }
      if (!reduit) raf = requestAnimationFrame(dessiner)
    }

    img.onload = () => {
      raf = requestAnimationFrame(dessiner)
    }
    img.src = photo
    return () => {
      vivant = false
      cancelAnimationFrame(raf)
    }
  }, [photo])

  // La barre avance vite puis ralentit : elle ne se remplit jamais tant que le résultat n'est pas là.
  const remplis = Math.min(BLOCS - 1, Math.round(BLOCS * (1 - Math.exp(-secondes / 14))))
  const etape = ETAPES_SECONDES.reduce((n, s, i) => (secondes >= s ? i : n), 0)

  return (
    <div ref={bloc} className="scroll-mt-24 space-y-5">
      <h2 className="text-lg font-bold">{a.titre.replace("{coiffure}", coiffure)}</h2>
      <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-xl bg-muted">
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
        {/* Cadre de sélection autour de la tête, avec ses poignées et le nom de la coiffure. */}
        <div
          aria-hidden="true"
          className="absolute border-2 border-accent-strong"
          style={{ left: `${ZONE.x * 100}%`, top: `${ZONE.y * 100}%`, width: `${ZONE.l * 100}%`, height: `${ZONE.h * 100}%` }}
        >
          {POIGNEES.map(([x, y]) => (
            <i
              key={`${x}-${y}`}
              className="absolute size-2 -translate-x-1/2 -translate-y-1/2 border-2 border-accent-strong bg-card"
              style={{ left: `${x}%`, top: `${y}%` }}
            />
          ))}
          <span className="absolute bottom-0 left-1/2 max-w-[90%] -translate-x-1/2 translate-y-[calc(100%+8px)] truncate rounded-full bg-accent-strong px-2.5 py-0.5 text-[0.8125rem] font-semibold text-background">
            {coiffure}
          </span>
        </div>
      </div>

      <div role="status" aria-live="polite" className="mx-auto w-full max-w-sm space-y-2.5">
        <p className="text-[0.9375rem] font-semibold">{a.etapes[etape]}</p>
        <div aria-hidden="true" className="flex gap-1">
          {Array.from({ length: BLOCS }, (_, i) => (
            <span key={i} className={cn("h-3 flex-1 rounded-[3px] transition-colors duration-300 motion-reduce:transition-none", i < remplis ? "bg-accent-strong" : "bg-primary/40")} />
          ))}
        </div>
        <p className="text-[0.875rem] text-muted-foreground">{a.duree}</p>
      </div>
    </div>
  )
}
