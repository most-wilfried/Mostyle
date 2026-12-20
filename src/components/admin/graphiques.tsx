"use client"

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react"

import { useLangue } from "@/i18n/client"
import { cn } from "@/lib/utils"

/*
 * Graphiques du tableau de bord, dessinés en SVG à la largeur réelle de la carte.
 * Règles : traits fins, couleurs des séries en variables de thème (--serie-1, --serie-2),
 * textes dans les couleurs du texte, bulle d'info au survol et au clavier, tableau des chiffres sous chaque graphique.
 */

export type Point = { cle: string; valeurs: number[] }
export type Serie = { nom: string; couleur: "serie-1" | "serie-2" }
type Format = "nombre" | "dollars"

const HAUTEUR = 220
const MARGE = { haut: 12, droite: 12, bas: 26, gauche: 48 }

function useLargeur() {
  const ref = useRef<HTMLDivElement>(null)
  const [largeur, setLargeur] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setLargeur(Math.floor(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, largeur] as const
}

/** Maximum « rond » pour l'axe, et ses 4 graduations. */
function echelle(max: number) {
  if (max <= 0) return { haut: 4, pas: 1 }
  const brut = max / 4
  const puissance = 10 ** Math.floor(Math.log10(brut))
  const pas = [1, 2, 2.5, 5, 10].map((m) => m * puissance).find((p) => p >= brut) ?? brut
  return { haut: pas * 4, pas }
}

function useFormats(format: Format) {
  const { langue } = useLangue()
  const loc = langue === "fr" ? "fr-FR" : "en-GB"
  const valeur = (n: number) =>
    format === "dollars"
      ? langue === "fr"
        ? `${new Intl.NumberFormat(loc, { maximumFractionDigits: n < 10 ? 2 : 0 }).format(n)} $`
        : `$${new Intl.NumberFormat(loc, { maximumFractionDigits: n < 10 ? 2 : 0 }).format(n)}`
      : new Intl.NumberFormat(loc, { notation: n >= 10000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(n)
  return { valeur, loc }
}

/** Libellés de l'axe et de la bulle selon le pas : jour, mois ou heure. */
export function useLibelles(pas: "day" | "month" | "hour") {
  const { langue } = useLangue()
  const loc = langue === "fr" ? "fr-FR" : "en-GB"
  if (pas === "hour") return { court: (c: string) => `${c}h`, long: (c: string) => `${c}h – ${Number(c) + 1}h` }
  const d = (c: string) => new Date(`${c}T12:00:00Z`)
  if (pas === "month")
    return {
      court: (c: string) => new Intl.DateTimeFormat(loc, { month: "short", timeZone: "UTC" }).format(d(c)),
      long: (c: string) => new Intl.DateTimeFormat(loc, { month: "long", year: "numeric", timeZone: "UTC" }).format(d(c)),
    }
  return {
    court: (c: string) => new Intl.DateTimeFormat(loc, { day: "numeric", month: "short", timeZone: "UTC" }).format(d(c)),
    long: (c: string) => new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(d(c)),
  }
}

function Legende({ series, forme }: { series: Serie[]; forme: "trait" | "carre" }) {
  if (series.length < 2) return null
  return (
    <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.875rem] text-muted-foreground">
      {series.map((s) => (
        <li key={s.nom} className="flex items-center gap-2">
          <span aria-hidden="true" className={cn(forme === "trait" ? "h-0.5 w-4 rounded-full" : "size-3 rounded-[3px]")} style={{ background: `var(--${s.couleur})` }} />
          {s.nom}
        </li>
      ))}
    </ul>
  )
}

function Bulle({ x, largeur, titre, lignes }: { x: number; largeur: number; titre: string; lignes: { nom: string; valeur: string; couleur: string }[] }) {
  const gauche = Math.min(Math.max(x - 90, 0), Math.max(largeur - 180, 0))
  return (
    <div role="status" className="pointer-events-none absolute top-0 z-10 w-[180px] rounded-lg border border-border bg-card px-3 py-2 text-[0.8125rem] shadow-soft" style={{ left: gauche }}>
      <p className="mb-1 text-muted-foreground first-letter:uppercase">{titre}</p>
      {lignes.map((l) => (
        <p key={l.nom} className="flex items-center gap-2">
          <span aria-hidden="true" className="h-0.5 w-3 shrink-0 rounded-full" style={{ background: `var(--${l.couleur})` }} />
          <span className="font-semibold text-foreground tabular-nums">{l.valeur}</span>
          <span className="truncate text-muted-foreground">{l.nom}</span>
        </p>
      ))}
    </div>
  )
}

function Axes({ largeur, haut, pas, valeur, ticks }: { largeur: number; haut: number; pas: number; valeur: (n: number) => string; ticks: { x: number; texte: string }[] }) {
  const y = (v: number) => MARGE.haut + (HAUTEUR - MARGE.haut - MARGE.bas) * (1 - v / haut)
  return (
    <g className="text-[0.75rem]" fill="currentColor">
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <line x1={MARGE.gauche} x2={largeur - MARGE.droite} y1={y(i * pas)} y2={y(i * pas)} stroke="var(--border)" strokeWidth={1} />
          <text x={MARGE.gauche - 8} y={y(i * pas)} dy="0.32em" textAnchor="end" className="fill-muted-foreground tabular-nums">
            {valeur(i * pas)}
          </text>
        </g>
      ))}
      {ticks.map((t, i) => (
        <text key={i} x={t.x} y={HAUTEUR - 6} textAnchor="middle" className="fill-muted-foreground">
          {t.texte}
        </text>
      ))}
    </g>
  )
}

/** Indices des graduations de l'axe horizontal : environ une tous les 70 px. */
function graduations(n: number, largeurUtile: number) {
  const max = Math.max(2, Math.floor(largeurUtile / 70))
  if (n <= max) return Array.from({ length: n }, (_, i) => i)
  const pas = Math.ceil((n - 1) / (max - 1))
  const r: number[] = []
  for (let i = 0; i < n; i += pas) r.push(i)
  return r
}

function TableauChiffres({ points, series, libelle, valeur, entete }: { points: Point[]; series: Serie[]; libelle: (c: string) => string; valeur: (n: number) => string; entete: string }) {
  const { t } = useLangue()
  return (
    <details className="mt-3 text-[0.875rem]">
      <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-accent-strong">{t.tableauDeBord.voirChiffres}</summary>
      <div className="max-h-64 overflow-auto rounded-lg border border-border">
        <table className="w-full text-left">
          <thead className="sticky top-0 bg-muted">
            <tr>
              <th scope="col" className="px-3 py-2 font-semibold">{entete}</th>
              {series.map((s) => (
                <th key={s.nom} scope="col" className="px-3 py-2 text-right font-semibold">{s.nom}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {points.map((p) => (
              <tr key={p.cle}>
                <th scope="row" className="px-3 py-1.5 font-normal first-letter:uppercase">{libelle(p.cle)}</th>
                {series.map((s, i) => (
                  <td key={s.nom} className="px-3 py-1.5 text-right tabular-nums">{valeur(p.valeurs[i] ?? 0)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}

function Cadre({ children, vide, titre }: { children: ReactNode; vide: boolean; titre: string }) {
  const { t } = useLangue()
  if (vide) return <p className="flex h-[120px] items-center justify-center rounded-xl bg-muted text-[0.9375rem] text-muted-foreground">{t.tableauDeBord.aucuneDonnee}</p>
  return (
    <figure aria-label={titre} className="m-0">
      {children}
    </figure>
  )
}

/** Navigation au clavier dans un graphique : flèches gauche et droite. */
function useCurseur(n: number) {
  const [i, setI] = useState<number | null>(null)
  const clavier = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") setI((v) => Math.min((v ?? -1) + 1, n - 1))
    else if (e.key === "ArrowLeft") setI((v) => Math.max((v ?? n) - 1, 0))
    else if (e.key === "Escape") setI(null)
    else return
    e.preventDefault()
  }
  return { i, setI, clavier }
}

export function Courbe({ points, series, pas, format = "nombre", titre }: { points: Point[]; series: Serie[]; pas: "day" | "month" | "hour"; format?: Format; titre: string }) {
  const [ref, largeur] = useLargeur()
  const { valeur } = useFormats(format)
  const lib = useLibelles(pas)
  const { t } = useLangue()
  const { i, setI, clavier } = useCurseur(points.length)
  const max = Math.max(0, ...points.flatMap((p) => p.valeurs))
  const { haut, pas: pasAxe } = echelle(max)
  const utile = largeur - MARGE.gauche - MARGE.droite
  const x = (k: number) => MARGE.gauche + (points.length < 2 ? utile / 2 : (utile * k) / (points.length - 1))
  const y = (v: number) => MARGE.haut + (HAUTEUR - MARGE.haut - MARGE.bas) * (1 - v / haut)
  const chemin = (s: number) => points.map((p, k) => `${k ? "L" : "M"}${x(k).toFixed(1)},${y(p.valeurs[s] ?? 0).toFixed(1)}`).join("")
  const survol = (clientX: number, gauche: number) => {
    const k = Math.round(((clientX - gauche - MARGE.gauche) / Math.max(utile, 1)) * (points.length - 1))
    setI(Math.min(Math.max(k, 0), points.length - 1))
  }
  const dernier = points.length - 1
  return (
    <Cadre vide={max === 0} titre={titre}>
      <Legende series={series} forme="trait" />
      <div ref={ref} className="relative">
        {largeur > 0 && (
          <svg
            width={largeur}
            height={HAUTEUR}
            role="img"
            aria-label={titre}
            tabIndex={0}
            onKeyDown={clavier}
            onBlur={() => setI(null)}
            onPointerMove={(e) => survol(e.clientX, e.currentTarget.getBoundingClientRect().left)}
            onPointerLeave={() => setI(null)}
            className="block touch-pan-y rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Axes largeur={largeur} haut={haut} pas={pasAxe} valeur={valeur} ticks={graduations(points.length, utile).map((k) => ({ x: x(k), texte: lib.court(points[k].cle) }))} />
            {series.length === 1 && <path d={`${chemin(0)}L${x(dernier)},${y(0)}L${x(0)},${y(0)}Z`} fill={`var(--${series[0].couleur})`} fillOpacity={0.1} />}
            {series.map((s, si) => (
              <path key={s.nom} d={chemin(si)} fill="none" stroke={`var(--${s.couleur})`} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            ))}
            {i === null &&
              series.map((s, si) => <circle key={s.nom} cx={x(dernier)} cy={y(points[dernier].valeurs[si] ?? 0)} r={4} fill={`var(--${s.couleur})`} stroke="var(--card)" strokeWidth={2} />)}
            {i !== null && (
              <g>
                <line x1={x(i)} x2={x(i)} y1={MARGE.haut} y2={HAUTEUR - MARGE.bas} stroke="var(--muted-foreground)" strokeWidth={1} />
                {series.map((s, si) => (
                  <circle key={s.nom} cx={x(i)} cy={y(points[i].valeurs[si] ?? 0)} r={4} fill={`var(--${s.couleur})`} stroke="var(--card)" strokeWidth={2} />
                ))}
              </g>
            )}
          </svg>
        )}
        {i !== null && (
          <Bulle
            x={x(i)}
            largeur={largeur}
            titre={lib.long(points[i].cle)}
            lignes={series.map((s, si) => ({ nom: s.nom, valeur: valeur(points[i].valeurs[si] ?? 0), couleur: s.couleur }))}
          />
        )}
      </div>
      <TableauChiffres points={points} series={series} libelle={lib.long} valeur={valeur} entete={pas === "hour" ? t.tableauDeBord.heure : t.tableauDeBord.date} />
    </Cadre>
  )
}

/** Colonnes, empilées s'il y a deux séries (2 px d'espace entre les parts, coin arrondi en haut seulement). */
export function Colonnes({ points, series, pas, format = "nombre", titre }: { points: Point[]; series: Serie[]; pas: "day" | "month" | "hour"; format?: Format; titre: string }) {
  const [ref, largeur] = useLargeur()
  const { valeur } = useFormats(format)
  const lib = useLibelles(pas)
  const { t } = useLangue()
  const { i, setI, clavier } = useCurseur(points.length)
  const totaux = points.map((p) => p.valeurs.slice(0, series.length).reduce((a, b) => a + b, 0))
  const max = Math.max(0, ...totaux)
  const { haut, pas: pasAxe } = echelle(max)
  const utile = largeur - MARGE.gauche - MARGE.droite
  const bande = utile / Math.max(points.length, 1)
  const epaisseur = Math.max(2, Math.min(24, bande * 0.7))
  const cx = (k: number) => MARGE.gauche + bande * k + bande / 2
  const hauteurUtile = HAUTEUR - MARGE.haut - MARGE.bas
  const base = HAUTEUR - MARGE.bas
  const rayon = Math.min(4, epaisseur / 2)
  /** Rectangle au coin haut arrondi, carré à la base. */
  const barre = (x0: number, y0: number, w: number, h: number, arrondi: boolean) => {
    if (h <= 0) return ""
    const r = arrondi ? Math.min(rayon, h) : 0
    return `M${x0},${y0 + h}V${y0 + r}Q${x0},${y0} ${x0 + r},${y0}H${x0 + w - r}Q${x0 + w},${y0} ${x0 + w},${y0 + r}V${y0 + h}Z`
  }
  return (
    <Cadre vide={max === 0} titre={titre}>
      <Legende series={series} forme="carre" />
      <div ref={ref} className="relative">
        {largeur > 0 && (
          <svg
            width={largeur}
            height={HAUTEUR}
            role="img"
            aria-label={titre}
            tabIndex={0}
            onKeyDown={clavier}
            onBlur={() => setI(null)}
            onPointerLeave={() => setI(null)}
            className="block touch-pan-y rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Axes largeur={largeur} haut={haut} pas={pasAxe} valeur={valeur} ticks={graduations(points.length, utile).map((k) => ({ x: cx(k), texte: lib.court(points[k].cle) }))} />
            {points.map((p, k) => {
              let y0 = base
              const parts = series.map((s, si) => ({ s, h: ((p.valeurs[si] ?? 0) / haut) * hauteurUtile })).filter((x) => x.h > 0)
              return (
                <g key={p.cle} opacity={i === null || i === k ? 1 : 0.55}>
                  {parts.map(({ s, h }, j) => {
                    const ecart = j > 0 ? 2 : 0
                    const hh = Math.max(h - ecart, 1)
                    y0 -= h
                    return <path key={s.nom} d={barre(cx(k) - epaisseur / 2, y0, epaisseur, hh, j === parts.length - 1)} fill={`var(--${s.couleur})`} />
                  })}
                  <rect x={cx(k) - bande / 2} y={MARGE.haut} width={bande} height={hauteurUtile} fill="transparent" onPointerEnter={() => setI(k)} />
                </g>
              )
            })}
          </svg>
        )}
        {i !== null && (
          <Bulle
            x={cx(i)}
            largeur={largeur}
            titre={lib.long(points[i].cle)}
            lignes={series.map((s, si) => ({ nom: s.nom, valeur: valeur(points[i].valeurs[si] ?? 0), couleur: s.couleur }))}
          />
        )}
      </div>
      <TableauChiffres points={points} series={series} libelle={lib.long} valeur={valeur} entete={pas === "hour" ? t.tableauDeBord.heure : t.tableauDeBord.date} />
    </Cadre>
  )
}
