"use client"

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react"
import { CameraIcon, CheckIcon, RefreshCwIcon, RotateCcwIcon, SwitchCameraIcon, XIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { useLangue } from "@/i18n/client"
import { reduirePhoto } from "@/lib/image-navigateur"
import { cn } from "@/lib/utils"

/*
 * Prise des photos de l'essai, en direct : la face (obligatoire), puis, si la personne le peut,
 * les deux profils, le dessus et l'arrière de la tête. Pas de choix dans la galerie.
 * La caméra s'ouvre dans la page, avec un repère à suivre pour chaque vue.
 * Si la caméra ne peut pas s'ouvrir dans la page (navigateur ancien, page non sécurisée),
 * l'appareil photo du téléphone s'ouvre à la place (champ « capture »).
 */

export const VUES = ["face", "gauche", "droite", "dessus", "arriere"] as const
export type Vue = (typeof VUES)[number]
/** Seule la face est obligatoire : la personne est souvent seule pour prendre les autres vues. */
export const VUES_REQUISES: readonly Vue[] = ["face"]
/** Vues proposées à la suite de la face ; l'arrière reste à la demande. */
const VUES_CONSEILLEES: readonly Vue[] = ["face", "gauche", "droite", "dessus"]
export type Photos = Partial<Record<Vue, { fichier: File; apercu: string }>>
/** Ce que la caméra photographie : une vue de la tête, ou la main pour l'essai d'ongles. */
export type Prise = Vue | "main"

/** Caméra conseillée pour chaque vue : celle de devant pour se voir, celle de dos pour qui aide. */
const CAMERA: Record<Prise, "user" | "environment"> = { face: "user", gauche: "user", droite: "user", dessus: "environment", arriere: "environment", main: "environment" }
/** En dessous de cette luminosité moyenne (0 à 255), la photo est trop sombre pour l'essai. */
const SEUIL_SOMBRE = 45

export function PriseDeVues({ photos, onChange }: { photos: Photos; onChange: (p: Photos) => void }) {
  const { t } = useLangue()
  const v = t.essaiPhoto.vues
  const [ouverte, setOuverte] = useState<Vue | null>(null)

  const suivante = (apres: Vue, p: Photos) => VUES.find((x, i) => i > VUES.indexOf(apres) && !p[x] && VUES_CONSEILLEES.includes(x)) ?? null

  function garder(vue: Vue, fichier: File) {
    const ancienne = photos[vue]
    if (ancienne) URL.revokeObjectURL(ancienne.apercu)
    const p = { ...photos, [vue]: { fichier, apercu: URL.createObjectURL(fichier) } }
    onChange(p)
    setOuverte(suivante(vue, p))
  }

  const faites = VUES_CONSEILLEES.filter((x) => photos[x]).length

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="text-[0.9375rem] font-semibold">{v.titre}</p>
        <p className="text-[0.875rem] text-muted-foreground">{v.avancement.replace("{n}", String(faites)).replace("{total}", String(VUES_CONSEILLEES.length))}</p>
      </div>
      <p className="text-[0.875rem] text-muted-foreground">{v.aide}</p>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {VUES.map((x) => {
          const p = photos[x]
          return (
            <li key={x}>
              <button
                type="button"
                onClick={() => setOuverte(x)}
                className={cn(
                  "relative flex aspect-[4/5] w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border bg-muted p-1.5 text-center outline-none transition-colors focus-visible:ring-4 focus-visible:ring-ring/30",
                  p ? "border-accent-strong" : "border-dashed border-input hover:border-accent-strong",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:) avant l'envoi */}
                {p && <img src={p.apercu} alt="" className="absolute inset-0 h-full w-full object-cover" />}
                {!p && <CameraIcon aria-hidden="true" className="size-5 text-muted-foreground" />}
                <span className={cn("relative rounded-full px-2 py-0.5 text-[0.8125rem] leading-tight font-semibold", p && "bg-card/90 shadow-soft")}>
                  {v.noms[x]}
                  {p && <CheckIcon aria-hidden="true" className="ml-1 inline size-3.5 text-accent-strong" />}
                </span>
                {!VUES_REQUISES.includes(x) && !p && <span className="relative text-[0.8125rem] text-muted-foreground">{VUES_CONSEILLEES.includes(x) ? v.conseille : v.facultatif}</span>}
                <span className="sr-only">{p ? v.reprendre : v.prendre}</span>
              </button>
            </li>
          )
        })}
      </ul>
      {!ouverte && faites < VUES_CONSEILLEES.length && (
        <Button type="button" variant="outline" onClick={() => setOuverte(VUES_CONSEILLEES.find((x) => !photos[x]) ?? "face")}>
          <CameraIcon aria-hidden="true" />
          {faites === 0 ? v.commencer : v.continuer}
        </Button>
      )}
      {ouverte && <Camera key={ouverte} vue={ouverte} onPhoto={(f) => garder(ouverte, f)} onFermer={() => setOuverte(null)} />}
    </div>
  )
}

type Etat = "demarrage" | "direct" | "apercu" | "refusee" | "indisponible"

export function Camera({ vue, onPhoto, onFermer }: { vue: Prise; onPhoto: (f: File) => void; onFermer: () => void }) {
  const { t } = useLangue()
  const v = t.essaiPhoto.vues
  const video = useRef<HTMLVideoElement>(null)
  const flux = useRef<MediaStream | null>(null)
  const boite = useRef<HTMLDivElement>(null)
  const [cote, setCote] = useState<"user" | "environment">(CAMERA[vue])
  const [etat, setEtat] = useState<Etat>("demarrage")
  const [prise, setPrise] = useState<{ fichier: File; apercu: string } | null>(null)
  const [sombre, setSombre] = useState(false)

  const arreter = useCallback(() => {
    flux.current?.getTracks().forEach((p) => p.stop())
    flux.current = null
  }, [])

  // Ouvre la caméra demandée ; la referme en quittant.
  useEffect(() => {
    let annule = false
    async function ouvrir() {
      if (!navigator.mediaDevices?.getUserMedia) return setEtat("indisponible")
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: cote }, width: { ideal: 1920 }, height: { ideal: 1920 } }, audio: false })
        if (annule) return s.getTracks().forEach((p) => p.stop())
        flux.current = s
        if (video.current) {
          video.current.srcObject = s
          await video.current.play().catch(() => {})
        }
        setEtat("direct")
      } catch (err) {
        if (annule) return
        setEtat(err instanceof DOMException && err.name === "NotAllowedError" ? "refusee" : "indisponible")
      }
    }
    void ouvrir()
    return () => {
      annule = true
      arreter()
    }
  }, [cote, arreter])

  // Entre accolades : dans les navigateurs récents, scrollIntoView renvoie une promesse,
  // que React prendrait pour une fonction de nettoyage.
  useEffect(() => {
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    boite.current?.scrollIntoView({ block: "nearest", behavior: reduit ? "auto" : "smooth" })
  }, [])
  useEffect(() => () => void (prise && URL.revokeObjectURL(prise.apercu)), [prise])

  async function verifier(f: File) {
    const r = await reduirePhoto(f, 1280)
    setSombre((await luminosite(r)) < SEUIL_SOMBRE)
    setPrise({ fichier: r, apercu: URL.createObjectURL(r) })
    setEtat("apercu")
  }

  async function declencher() {
    const el = video.current
    if (!el || !el.videoWidth) return
    const k = Math.min(1, 1280 / Math.max(el.videoWidth, el.videoHeight))
    const toile = document.createElement("canvas")
    toile.width = Math.round(el.videoWidth * k)
    toile.height = Math.round(el.videoHeight * k)
    toile.getContext("2d")?.drawImage(el, 0, 0, toile.width, toile.height)
    const blob = await new Promise<Blob | null>((r) => toile.toBlob(r, "image/jpeg", 0.88))
    toile.width = 0
    if (blob) await verifier(new File([blob], `${vue}.jpg`, { type: "image/jpeg" }))
  }

  // Secours : l'appareil photo du téléphone, sans passer par la galerie.
  function depuisAppareil(ev: ChangeEvent<HTMLInputElement>) {
    const f = ev.target.files?.[0]
    ev.target.value = ""
    if (f) void verifier(f)
  }

  function valider() {
    if (!prise) return
    const f = prise.fichier
    setPrise(null) // l'aperçu est recréé par la vignette
    arreter()
    onPhoto(f)
  }

  function reprendre() {
    setPrise(null)
    setSombre(false)
    setEtat(flux.current ? "direct" : "indisponible")
  }

  const miroir = cote === "user"

  return (
    <div ref={boite} role="group" aria-label={v.noms[vue]} className="scroll-mt-24 space-y-3 rounded-xl border border-border bg-card p-3 shadow-soft">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{v.noms[vue]}</p>
          <p className="text-[0.875rem] text-muted-foreground">{v.consignes[vue]}</p>
        </div>
        <Button type="button" variant="ghost" size="icon" onClick={onFermer} aria-label={v.fermer}>
          <XIcon aria-hidden="true" />
        </Button>
      </div>

      <div className="relative mx-auto aspect-[3/4] w-full max-w-sm overflow-hidden rounded-xl bg-muted">
        <video
          ref={video}
          playsInline
          muted
          aria-hidden="true"
          className={cn("absolute inset-0 h-full w-full object-cover", miroir && "-scale-x-100", etat !== "direct" && "invisible")}
        />
        {etat === "direct" && <Repere vue={vue} />}
        {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:) avant l'envoi */}
        {etat === "apercu" && prise && <img src={prise.apercu} alt={v.apercuAlt.replace("{vue}", v.noms[vue])} className="absolute inset-0 h-full w-full object-cover" />}
        {(etat === "demarrage" || etat === "refusee" || etat === "indisponible") && (
          <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
            <CameraIcon aria-hidden="true" className="size-7 text-muted-foreground" />
            <p className="text-[0.9375rem]">{etat === "demarrage" ? v.ouverture : etat === "refusee" ? v.cameraRefusee : v.cameraIndisponible}</p>
          </div>
        )}
      </div>

      {sombre && etat === "apercu" && (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-[0.875rem] font-medium text-destructive">
          {v.tropSombre}
        </p>
      )}

      <div className="flex flex-wrap justify-center gap-2">
        {etat === "direct" && (
          <>
            <Button type="button" size="lg" onClick={() => void declencher()}>
              <CameraIcon aria-hidden="true" />
              {v.prendre}
            </Button>
            <Button type="button" size="lg" variant="outline" onClick={() => setCote((c) => (c === "user" ? "environment" : "user"))}>
              <SwitchCameraIcon aria-hidden="true" />
              {v.changerCamera}
            </Button>
          </>
        )}
        {etat === "apercu" && (
          <>
            <Button type="button" size="lg" onClick={valider} disabled={sombre}>
              <CheckIcon aria-hidden="true" />
              {v.valider}
            </Button>
            <Button type="button" size="lg" variant="outline" onClick={reprendre}>
              <RotateCcwIcon aria-hidden="true" />
              {v.reprendre}
            </Button>
          </>
        )}
        {(etat === "refusee" || etat === "indisponible") && (
          <>
            <label className={cn(buttonVariants({ size: "lg" }), "cursor-pointer has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/30")}>
              <input type="file" accept="image/*" capture={CAMERA[vue]} className="sr-only" onChange={depuisAppareil} />
              <CameraIcon aria-hidden="true" />
              {v.ouvrirAppareil}
            </label>
            {etat === "refusee" && (
              <Button type="button" size="lg" variant="outline" onClick={() => location.reload()}>
                <RefreshCwIcon aria-hidden="true" />
                {v.reessayer}
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  )
}

/** Repère à suivre, posé sur l'image de la caméra. Couleurs du thème, aucun texte. */
function Repere({ vue }: { vue: Prise }) {
  const trace = "fill-none stroke-card stroke-[0.8] [stroke-dasharray:2.5_2] drop-shadow"
  return (
    <svg viewBox="0 0 100 133" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
      {vue === "face" && <ellipse cx="50" cy="58" rx="27" ry="36" className={trace} />}
      {vue === "gauche" && <path d="M58 22 C34 20 26 40 28 58 C29 66 24 70 26 74 C29 78 32 78 32 84 C32 92 40 96 50 95 C56 94 60 100 60 110" className={trace} />}
      {vue === "droite" && <path d="M42 22 C66 20 74 40 72 58 C71 66 76 70 74 74 C71 78 68 78 68 84 C68 92 60 96 50 95 C44 94 40 100 40 110" className={trace} />}
      {vue === "dessus" && <ellipse cx="50" cy="62" rx="32" ry="38" className={trace} />}
      {vue === "main" && (
        <>
          {[33, 44, 55, 66].map((x, i) => (
            <ellipse key={x} cx={x} cy={i === 0 || i === 3 ? 50 : 44} rx="5" ry="17" className={trace} />
          ))}
          <ellipse cx="24" cy="80" rx="5" ry="13" transform="rotate(-40 24 80)" className={trace} />
          <rect x="28" y="64" width="44" height="46" rx="12" className={trace} />
        </>
      )}
      {vue === "arriere" && (
        <>
          <ellipse cx="50" cy="56" rx="28" ry="34" className={trace} />
          <path d="M38 92 C38 102 34 108 26 114 M62 92 C62 102 66 108 74 114" className={trace} />
        </>
      )}
    </svg>
  )
}

/** Luminosité moyenne d'une photo (0 à 255), mesurée sur une petite copie. */
async function luminosite(f: File) {
  try {
    const img = await createImageBitmap(f)
    const toile = document.createElement("canvas")
    toile.width = 48
    toile.height = 48
    const ctx = toile.getContext("2d")
    if (!ctx) return img.close(), 255
    ctx.drawImage(img, 0, 0, 48, 48)
    img.close()
    const d = ctx.getImageData(0, 0, 48, 48).data
    let somme = 0
    for (let i = 0; i < d.length; i += 4) somme += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]
    return somme / (d.length / 4)
  } catch {
    return 255
  }
}
