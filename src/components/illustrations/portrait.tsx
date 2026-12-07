/*
 * Portraits illustrés originaux, dessinés pour Mostyle (aucune image externe).
 * Ils servent de visuels d'exemple tant que la banque de photos sous licence
 * n'est pas prête. Un portrait = une teinte de peau + une coiffure.
 */

import type { ReactNode } from "react"

export type Teinte = "ebene" | "brune" | "caramel" | "miel"
export type Cheveux = "noir" | "brun" | "acajou"
export type Coiffure =
  | "degrade"
  | "afro-court"
  | "waves"
  | "twists-homme"
  | "locks-homme"
  | "tresses-plaquees"
  | "box-braids"
  | "afro-volume"
  | "chignon"
  | "vanilles"
  | "tissage-lisse"
  | "coupe-courte"
  | "nattes-collees"
  | "naturel-attache"
  | "ras"

export type Fond = "sky" | "rose" | "mint" | "rose-soft" | "primary"

/* Couleurs propres aux illustrations (peau, cheveux) : ce ne sont pas des couleurs d'interface. */
const PEAUX: Record<Teinte, { peau: string; ombre: string; levres: string }> = {
  ebene: { peau: "#5E3B2A", ombre: "#4C2E20", levres: "#3E2219" },
  brune: { peau: "#7E5034", ombre: "#6A4129", levres: "#552E1E" },
  caramel: { peau: "#A86E49", ombre: "#925C3B", levres: "#7A4230" },
  miel: { peau: "#C98E64", ombre: "#B57A52", levres: "#97563F" },
}

const TEINTES_CHEVEUX: Record<Cheveux, { base: string; reflet: string }> = {
  noir: { base: "#1F1916", reflet: "#3A302B" },
  brun: { base: "#3B2A22", reflet: "#5A4236" },
  acajou: { base: "#4A2026", reflet: "#6E3239" },
}

const VETEMENTS: Record<Fond, string> = {
  sky: "var(--rose)",
  rose: "var(--primary)",
  mint: "var(--rose)",
  "rose-soft": "var(--mint)",
  primary: "var(--mint)",
}

type Couleurs = { base: string; reflet: string }

/* Arrondi des coordonnées : évite les écarts de calcul entre serveur et navigateur. */
const r2 = (n: number) => Math.round(n * 100) / 100

/* ------------------------------------------------------------ coiffures */

function calotte(c: Couleurs, bas = 100, props: { opacity?: number } = {}) {
  // Couvre le haut du crâne jusqu'à la ligne d'implantation (bas).
  return (
    <path
      d={`M71 ${bas + 14} C66 70 96 56 120 56 C144 56 174 70 169 ${bas + 14} C160 ${bas - 4} 146 ${bas - 10} 120 ${bas - 10} C94 ${bas - 10} 80 ${bas - 4} 71 ${bas + 14} Z`}
      fill={c.base}
      {...props}
    />
  )
}

function boucles(cx: number, cy: number, rayon: number, taille: number, debut: number, fin: number, pas: number, fill: string) {
  const out: ReactNode[] = []
  for (let a = debut; a <= fin; a += pas) {
    const r = (a * Math.PI) / 180
    out.push(<circle key={a} cx={r2(cx + Math.cos(r) * rayon)} cy={r2(cy + Math.sin(r) * rayon)} r={taille} fill={fill} />)
  }
  return out
}

function torsade(x: number, y0: number, y1: number, largeur: number, c: Couleurs, cle: string, inclinaison = 0) {
  // Une vanille (twist) : une suite de petits ovales.
  const out: ReactNode[] = []
  const pas = largeur * 0.95
  let i = 0
  for (let y = y0; y <= y1; y += pas) {
    const dx = ((y - y0) / Math.max(1, y1 - y0)) * inclinaison
    out.push(
      <ellipse
        key={`${cle}-${i}`}
        cx={r2(x + dx + (i % 2 ? 1.2 : -1.2))}
        cy={r2(y)}
        rx={r2(largeur * 0.62)}
        ry={r2(largeur * 0.55)}
        fill={i % 2 ? c.reflet : c.base}
      />
    )
    i++
  }
  return out
}

function tresse(x0: number, y0: number, x1: number, y1: number, largeur: number, c: Couleurs, cle: string) {
  // Une tresse : un trait épais et un motif de mailles plus clair.
  return (
    <g key={cle}>
      <path d={`M${x0} ${y0} Q${(x0 + x1) / 2 + (x1 > x0 ? 4 : -4)} ${(y0 + y1) / 2} ${x1} ${y1}`} stroke={c.base} strokeWidth={largeur} strokeLinecap="round" fill="none" />
      <path
        d={`M${x0} ${y0} Q${(x0 + x1) / 2 + (x1 > x0 ? 4 : -4)} ${(y0 + y1) / 2} ${x1} ${y1}`}
        stroke={c.reflet}
        strokeWidth={largeur * 0.55}
        strokeDasharray={`${largeur * 0.45} ${largeur * 0.55}`}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  )
}

function dessinerCoiffure(style: Coiffure, c: Couleurs): { arriere: ReactNode; avant: ReactNode } {
  switch (style) {
    case "ras":
      return {
        arriere: null,
        avant: (
          <g>
            <path d="M74 108 C70 66 98 58 120 58 C142 58 170 66 166 108 C158 94 146 90 120 90 C94 90 82 94 74 108 Z" fill={c.base} />
            <path d="M90 66 C104 61 136 61 150 66" stroke={c.reflet} strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        ),
      }
    case "degrade":
      return {
        arriere: null,
        avant: (
          <g>
            <path d="M74 112 C70 64 98 50 120 50 C142 50 170 64 166 112 C160 92 148 84 120 84 C92 84 80 92 74 112 Z" fill={c.base} />
            <path d="M74 112 C73 120 74 128 76 134 L80 134 C79 124 79 116 82 104 Z" fill={c.base} opacity="0.45" />
            <path d="M166 112 C167 120 166 128 164 134 L160 134 C161 124 161 116 158 104 Z" fill={c.base} opacity="0.45" />
            <path d="M92 62 C104 56 136 56 148 62" stroke={c.reflet} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.8" />
          </g>
        ),
      }
    case "waves":
      return {
        arriere: null,
        avant: (
          <g>
            {calotte(c, 98)}
            {[70, 80, 90].map((y) => (
              <path key={y} d={`M84 ${y} q9 -6 18 0 t18 0 t18 0 t18 0`} stroke={c.reflet} strokeWidth="2.6" fill="none" strokeLinecap="round" />
            ))}
          </g>
        ),
      }
    case "afro-court":
      return {
        arriere: null,
        avant: (
          <g>
            {calotte(c, 100)}
            {boucles(120, 104, 46, 13, 192, 348, 13, c.base)}
            {boucles(120, 100, 34, 10, 205, 335, 20, c.reflet)}
          </g>
        ),
      }
    case "coupe-courte":
      return {
        arriere: null,
        avant: (
          <g>
            {calotte(c, 98)}
            {boucles(120, 104, 44, 11, 195, 345, 12, c.base)}
            {boucles(120, 100, 33, 8, 210, 330, 24, c.reflet)}
            <path d="M150 74 c8 -2 14 4 12 10" stroke="var(--rose)" strokeWidth="6" strokeLinecap="round" fill="none" />
          </g>
        ),
      }
    case "twists-homme": {
      const brins: ReactNode[] = []
      ;[84, 96, 108, 120, 132, 144, 156].forEach((x, i) => {
        const haut = 46 + Math.abs(3 - i) * 4
        brins.push(...torsade(x, haut, 92, 9, c, `t${i}`, (x - 120) * 0.12))
      })
      return { arriere: null, avant: <g>{calotte(c, 100)}{brins}</g> }
    }
    case "locks-homme": {
      const brins: ReactNode[] = []
      ;[78, 88, 98, 142, 152, 162].forEach((x, i) => {
        brins.push(
          <path key={`l${i}`} d={`M${x} 96 C${x + (x < 120 ? -6 : 6)} 140 ${x + (x < 120 ? -4 : 4)} 180 ${x + (x < 120 ? -8 : 8)} 214`} stroke={i % 2 ? c.reflet : c.base} strokeWidth="9" strokeLinecap="round" fill="none" />
        )
      })
      return {
        arriere: <g>{brins}</g>,
        avant: (
          <g>
            {calotte(c, 98)}
            {[92, 106, 120, 134, 148].map((x, i) => (
              <path key={x} d={`M${x} 62 C${x + 2} 72 ${x - 2} 84 ${x + (i % 2 ? 3 : -3)} 96`} stroke={c.reflet} strokeWidth="6" strokeLinecap="round" fill="none" />
            ))}
          </g>
        ),
      }
    }
    case "tresses-plaquees":
      return {
        arriere: null,
        avant: (
          <g>
            {calotte(c, 96)}
            {[88, 100, 112, 128, 140, 152].map((x, i) => (
              <path
                key={x}
                d={`M${x + (x < 120 ? -6 : 6)} ${100 - Math.abs(120 - x) * 0.25} C${x} 80 ${120 + (x - 120) * 0.6} 64 ${120 + (x - 120) * 0.45} 52`}
                stroke={c.reflet}
                strokeWidth="5"
                strokeDasharray="3 2.4"
                fill="none"
                strokeLinecap="round"
                opacity={i % 2 ? 0.95 : 0.8}
              />
            ))}
          </g>
        ),
      }
    case "nattes-collees":
      return {
        arriere: (
          <g>
            {tresse(98, 110, 86, 238, 13, c, "n1")}
            {tresse(142, 110, 154, 238, 13, c, "n2")}
          </g>
        ),
        avant: (
          <g>
            {calotte(c, 96)}
            {[86, 100, 114, 126, 140, 154].map((x) => (
              <path
                key={x}
                d={`M${120 + (x - 120) * 0.5} 54 C${x} 70 ${x + (x < 120 ? -4 : 4)} 86 ${x + (x < 120 ? -8 : 8)} 104`}
                stroke={c.reflet}
                strokeWidth="5"
                strokeDasharray="3 2.4"
                fill="none"
                strokeLinecap="round"
              />
            ))}
          </g>
        ),
      }
    case "box-braids": {
      const arriere: ReactNode[] = []
      for (let i = 0; i < 12; i++) {
        const x = 62 + i * 10.5
        const y0 = 76 + Math.abs(5.5 - i) * 4
        arriere.push(tresse(x, y0, x + (x < 120 ? -14 : 14), 262, 9, c, `b${i}`))
      }
      return {
        arriere: <g>{arriere}</g>,
        avant: (
          <g>
            {calotte(c, 96)}
            <path d="M120 58 L120 92" stroke={c.reflet} strokeWidth="2" />
            {tresse(80, 98, 64, 250, 9, c, "f1")}
            {tresse(88, 96, 78, 252, 9, c, "f2")}
            {tresse(160, 98, 176, 250, 9, c, "f3")}
            {tresse(152, 96, 162, 252, 9, c, "f4")}
            <rect x="72" y="170" width="16" height="5" rx="2.5" fill="var(--rose)" />
            <rect x="152" y="176" width="16" height="5" rx="2.5" fill="var(--mint)" />
          </g>
        ),
      }
    }
    case "afro-volume":
      return {
        arriere: (
          <g>
            <circle cx="120" cy="110" r="88" fill={c.base} />
            {boucles(120, 110, 86, 16, 0, 350, 15, c.base)}
            {boucles(120, 110, 70, 9, 10, 350, 25, c.reflet)}
          </g>
        ),
        avant: (
          <g>
            {calotte(c, 98)}
            {boucles(120, 100, 40, 9, 200, 340, 20, c.reflet)}
          </g>
        ),
      }
    case "chignon":
      return {
        arriere: (
          <g>
            <circle cx="120" cy="46" r="30" fill={c.base} />
            <path d="M100 40 C108 26 132 26 140 40 M104 54 C112 44 128 44 136 54" stroke={c.reflet} strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        ),
        avant: (
          <g>
            {calotte(c, 96)}
            {[96, 108, 120, 132, 144].map((x) => (
              <path key={x} d={`M${x + (x - 120) * 0.6} 96 C${x} 80 ${120 + (x - 120) * 0.3} 70 ${120 + (x - 120) * 0.2} 62`} stroke={c.reflet} strokeWidth="2" fill="none" opacity="0.8" />
            ))}
            <rect x="104" y="66" width="32" height="7" rx="3.5" fill="var(--rose)" />
          </g>
        ),
      }
    case "vanilles": {
      const arriere: ReactNode[] = []
      for (let i = 0; i < 11; i++) {
        const x = 66 + i * 10.8
        arriere.push(...torsade(x, 80 + Math.abs(5 - i) * 3, 214 + (i % 3) * 6, 10, c, `v${i}`, x < 120 ? -10 : 10))
      }
      return {
        arriere: <g>{arriere}</g>,
        avant: (
          <g>
            {calotte(c, 96)}
            {torsade(82, 92, 186, 10, c, "va", -6)}
            {torsade(158, 92, 186, 10, c, "vb", 6)}
            {torsade(96, 88, 118, 9, c, "vc", -4)}
          </g>
        ),
      }
    }
    case "tissage-lisse":
      return {
        arriere: <path d="M66 96 C56 160 58 230 52 262 L188 262 C182 230 184 160 174 96 Z" fill={c.base} />,
        avant: (
          <g>
            <path d="M120 54 C92 54 70 72 70 104 C70 140 74 172 66 214 C82 196 88 150 92 118 C100 96 112 84 128 72 C144 84 154 100 160 128 C164 160 168 196 176 214 C170 172 172 140 170 104 C170 72 148 54 120 54 Z" fill={c.base} />
            <path d="M128 60 C110 72 96 92 90 128" stroke={c.reflet} strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M134 64 C150 78 160 104 162 140" stroke={c.reflet} strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        ),
      }
    case "naturel-attache":
      return {
        arriere: (
          <g>
            {boucles(120, 54, 20, 13, 0, 345, 30, c.base)}
            <circle cx="120" cy="54" r="22" fill={c.base} />
            {boucles(120, 54, 14, 6, 10, 350, 50, c.reflet)}
          </g>
        ),
        avant: (
          <g>
            {calotte(c, 98)}
            <path d="M84 84 C96 72 144 72 156 84" stroke={c.reflet} strokeWidth="2.5" fill="none" />
            <rect x="106" y="70" width="28" height="7" rx="3.5" fill="var(--mint)" />
          </g>
        ),
      }
  }
}

/* -------------------------------------------------------------- portrait */

export type PortraitProps = {
  teinte: Teinte
  coiffure: Coiffure
  cheveux?: Cheveux
  fond?: Fond
  barbe?: boolean
  /** Texte alternatif. Laisser vide si l'image est décorative. */
  titre?: string
  className?: string
}

export function Portrait({ teinte, coiffure, cheveux = "noir", fond = "sky", barbe = false, titre, className }: PortraitProps) {
  const p = PEAUX[teinte]
  const c = TEINTES_CHEVEUX[cheveux]
  const { arriere, avant } = dessinerCoiffure(coiffure, c)

  return (
    <svg
      viewBox="0 0 240 280"
      className={className}
      role={titre ? "img" : undefined}
      aria-label={titre}
      aria-hidden={titre ? undefined : true}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="240" height="280" fill={`var(--${fond})`} />
      <circle cx="196" cy="44" r="34" fill="var(--card)" opacity="0.5" />
      <circle cx="34" cy="236" r="22" fill="var(--card)" opacity="0.35" />

      {arriere}

      {/* Cou et épaules */}
      <path d="M103 164 L103 206 L137 206 L137 164 Z" fill={p.ombre} />
      <path d="M30 280 C34 232 70 210 104 204 L136 204 C170 210 206 232 210 280 Z" fill={VETEMENTS[fond]} />
      <path d="M104 204 C110 218 130 218 136 204" fill={p.ombre} />

      {/* Oreilles et visage */}
      <ellipse cx="74" cy="128" rx="8" ry="12" fill={p.ombre} />
      <ellipse cx="166" cy="128" rx="8" ry="12" fill={p.ombre} />
      <path d="M120 66 C150 66 168 88 168 122 C168 156 148 180 120 180 C92 180 72 156 72 122 C72 88 90 66 120 66 Z" fill={p.peau} />

      {/* Traits : yeux fermés et apaisés, comme dans le logo */}
      <path d="M92 116 q8 -5 16 0" stroke={c.base} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M132 116 q8 -5 16 0" stroke={c.base} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M94 128 q6 5 12 0" stroke={c.base} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M134 128 q6 5 12 0" stroke={c.base} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M120 132 q-5 12 0 16" stroke={p.ombre} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M108 158 q12 8 24 0 q-12 -3 -24 0 Z" fill={p.levres} />
      <circle cx="96" cy="146" r="7" fill="var(--rose)" opacity="0.35" />
      <circle cx="144" cy="146" r="7" fill="var(--rose)" opacity="0.35" />

      {barbe && (
        <path d="M76 132 C78 168 98 188 120 188 C142 188 162 168 164 132 C158 156 146 168 132 168 C126 162 114 162 108 168 C94 168 82 156 76 132 Z" fill={c.base} opacity="0.92" />
      )}

      {avant}
    </svg>
  )
}
