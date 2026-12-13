"use client"

import { useEffect, useRef } from "react"

import { Logo } from "@/components/marque/logo"
import { useLangue } from "@/i18n/client"

import { ScriptEnLigne } from "@/components/site/script-en-ligne"

/*
 * Ouverture avec le logo : fond clair animé, apparition du logo, puis fondu vers la page.
 * - 2 secondes au maximum, une seule fois par session, bouton « Passer ».
 * - Sautée si l'utilisateur a réduit les animations.
 * - La page est déjà affichée derrière. La disparition est faite en CSS :
 *   même si JavaScript échoue, l'écran ne reste jamais bloqué.
 * - Le fond WebGL est un dessin original (aucune bibliothèque) ; sans WebGL, un dégradé CSS le remplace.
 */

const CLE = "mostyle-ouverture"
const DUREE_MS = 2000

const SCRIPT = `try{var d=document.documentElement;if(matchMedia('(prefers-reduced-motion: reduce)').matches||sessionStorage.getItem('${CLE}')){d.dataset.ouverture='non'}else{sessionStorage.setItem('${CLE}','1')}}catch(e){document.documentElement.dataset.ouverture='non'}`

function terminer() {
  document.documentElement.dataset.ouverture = "non"
}

export function Ouverture() {
  const fondRef = useRef<HTMLDivElement>(null)
  const { t } = useLangue()

  useEffect(() => {
    const conteneur = fondRef.current
    if (!conteneur || document.documentElement.dataset.ouverture === "non") return
    const minuteur = window.setTimeout(terminer, DUREE_MS + 100)
    // Un canvas neuf à chaque lancement : un contexte WebGL libéré ne peut pas resservir.
    const canvas = document.createElement("canvas")
    canvas.className = "absolute inset-0 size-full"
    canvas.setAttribute("aria-hidden", "true")
    conteneur.appendChild(canvas)
    const arreter = demarrerFond(canvas)
    if (!arreter) canvas.remove() // Sans WebGL : le dégradé CSS reste visible.
    return () => {
      window.clearTimeout(minuteur)
      arreter?.()
      canvas.remove()
    }
  }, [])

  return (
    <>
      <ScriptEnLigne html={SCRIPT} />
      <div className="ouverture" role="presentation">
        <div ref={fondRef} aria-hidden="true" className="absolute inset-0" />
        <div className="ouverture-logo relative">
          <Logo variante="complet" sizes="(min-width: 640px) 224px, 176px" className="w-44 sm:w-56" />
        </div>
        <button
          type="button"
          onClick={terminer}
          className="absolute right-4 bottom-[max(1.5rem,env(safe-area-inset-bottom))] min-h-11 rounded-full bg-card/90 px-5 text-[0.9375rem] font-semibold shadow-soft backdrop-blur hover:bg-card"
        >
          {t.ouverture.passer}
        </button>
      </div>
    </>
  )
}

/* ----------------------------------------------------------- fond WebGL */

const VERTEX = `attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}`

const FRAGMENT = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec3 c0;uniform vec3 c1;uniform vec3 c2;uniform vec3 c3;
void main(){
  vec2 p=(gl_FragCoord.xy-0.5*r)/min(r.x,r.y);
  vec2 b1=vec2(-0.5+0.16*sin(t*0.9),0.28+0.10*cos(t*0.8));
  vec2 b2=vec2(0.52+0.12*cos(t*0.7),-0.18+0.14*sin(t*1.1));
  vec2 b3=vec2(0.06*sin(t*1.3),-0.55+0.10*cos(t*0.6));
  vec3 col=c0;
  col=mix(col,c1,smoothstep(0.85,0.0,length(p-b1)));
  col=mix(col,c2,smoothstep(0.8,0.0,length(p-b2)));
  col=mix(col,c3,0.85*smoothstep(0.7,0.0,length(p-b3)));
  float w=0.5+0.5*sin((p.x+p.y*0.55)*13.0-t*2.2);
  col=mix(col,vec3(1.0),w*0.07);
  gl_FragColor=vec4(col,1.0);
}`

function couleur(nom: string): [number, number, number] {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(nom).trim().replace("#", "")
  if (!/^[0-9a-f]{6}$/i.test(hex)) return [1, 1, 1]
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]
}

function demarrerFond(canvas: HTMLCanvasElement): (() => void) | undefined {
  let gl: WebGLRenderingContext | null = null
  try {
    gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" })
  } catch {
    gl = null
  }
  if (!gl) return // Sans WebGL : le dégradé CSS de .ouverture reste visible.

  const compiler = (type: number, source: string) => {
    const s = gl.createShader(type)
    if (!s) return null
    gl.shaderSource(s, source)
    gl.compileShader(s)
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null
  }
  const vs = compiler(gl.VERTEX_SHADER, VERTEX)
  const fs = compiler(gl.FRAGMENT_SHADER, FRAGMENT)
  const programme = gl.createProgram()
  if (!vs || !fs || !programme) return
  gl.attachShader(programme, vs)
  gl.attachShader(programme, fs)
  gl.linkProgram(programme)
  if (!gl.getProgramParameter(programme, gl.LINK_STATUS)) return
  gl.useProgram(programme)

  const tampon = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, tampon)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const pos = gl.getAttribLocation(programme, "p")
  gl.enableVertexAttribArray(pos)
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0)

  const uR = gl.getUniformLocation(programme, "r")
  const uT = gl.getUniformLocation(programme, "t")
  gl.uniform3fv(gl.getUniformLocation(programme, "c0"), couleur("--background"))
  gl.uniform3fv(gl.getUniformLocation(programme, "c1"), couleur("--sky"))
  gl.uniform3fv(gl.getUniformLocation(programme, "c2"), couleur("--rose-soft"))
  gl.uniform3fv(gl.getUniformLocation(programme, "c3"), couleur("--mint"))

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  const redimensionner = () => {
    const l = Math.round(canvas.clientWidth * dpr)
    const h = Math.round(canvas.clientHeight * dpr)
    canvas.width = l
    canvas.height = h
    gl.viewport(0, 0, l, h)
    gl.uniform2f(uR, l, h)
  }
  redimensionner()
  window.addEventListener("resize", redimensionner)

  const debut = performance.now()
  let image = 0
  const dessiner = (maintenant: number) => {
    const ecoule = maintenant - debut
    if (ecoule > DUREE_MS || document.documentElement.dataset.ouverture === "non" || document.hidden) return
    gl.uniform1f(uT, ecoule / 1000)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    image = requestAnimationFrame(dessiner)
  }
  image = requestAnimationFrame(dessiner)

  return () => {
    cancelAnimationFrame(image)
    window.removeEventListener("resize", redimensionner)
    gl.deleteBuffer(tampon)
    gl.deleteProgram(programme)
    gl.deleteShader(vs)
    gl.deleteShader(fs)
    gl.getExtension("WEBGL_lose_context")?.loseContext()
  }
}
