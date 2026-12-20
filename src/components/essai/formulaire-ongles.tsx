"use client"

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react"
import Image from "next/image"
import { CameraIcon, CheckIcon, HandIcon, ImageUpIcon, LoaderCircleIcon } from "lucide-react"

import { creerEssaiOngles, type ResultatEssaiOngles } from "@/app/actions/essais"
import { AvantApres } from "@/components/accueil/avant-apres"
import { AttenteEssai } from "@/components/essai/attente-essai"
import { ChoixCouleur } from "@/components/essai/choix-couleur"
import { ImportModele, useModeleDepart, type PhotoLocale } from "@/components/essai/import-modele"
import { Camera } from "@/components/essai/prise-de-vues"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { COULEURS_ONGLES } from "@/data/couleurs"
import { LienLocal, useLangue } from "@/i18n/client"
import { PRIX_ESSAI } from "@/lib/prix-essais"
import { fcfa } from "@/lib/site"
import { cn } from "@/lib/utils"

export type ModeleOnglesChoix = {
  slug: string
  nom: string
  resume: string
  /** Photo du modèle (public/ongles), avec son auteur·rice. */
  photo?: { src: string; largeur: number; hauteur: number; auteur: string; source: string }
}

/*
 * Essai d'ongles : un modèle (du catalogue ou importé), une couleur facultative, une ou deux photos
 * des mains prises en direct (les deux mains sur une photo, ou une main puis l'autre), les deux accords,
 * puis le résultat : seuls les ongles changent. Mêmes règles de paiement que la coiffure,
 * avec des essais gratuits comptés à part.
 */
export function FormulaireOngles({
  modeles,
  gratuitsRestants,
  test = false,
  initiale = null,
  modeleDepart = null,
}: {
  modeles: ModeleOnglesChoix[]
  gratuitsRestants: number
  test?: boolean
  /** Modèle déjà choisi (slug, ou "perso" avec la photo d'une réalisation). */
  initiale?: string | null
  modeleDepart?: string | null
}) {
  const { langue, t } = useLangue()
  const e = t.essaiPhoto
  const o = t.essaiOngles
  const [slug, setSlug] = useState(initiale ?? "")
  const [couleur, setCouleur] = useState("")
  const [modelePerso, setModelePerso] = useState<PhotoLocale | null>(null)
  useModeleDepart(modeleDepart, setModelePerso)
  const [mains, setMains] = useState<[PhotoLocale | null, PhotoLocale | null]>([null, null])
  const [camera, setCamera] = useState<0 | 1 | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)
  const [restants, setRestants] = useState(gratuitsRestants)
  const [paiement, setPaiement] = useState(false)
  const [resultat, setResultat] = useState<(ResultatEssaiOngles & { nom: string; photos: string[] }) | null>(null)
  const [enCours, demarrer] = useTransition()
  const formulaire = useRef<HTMLFormElement>(null)
  const blocPaiement = useRef<HTMLDivElement>(null)
  const nomModele = slug === "perso" ? e.importModele.nom : (modeles.find((m) => m.slug === slug)?.nom ?? null)
  const payant = restants === 0
  const prix = fcfa(PRIX_ESSAI.ongles, langue)

  // Aperçus locaux : libérés quand ils sont remplacés ou en quittant la page.
  const dernieres = useRef(mains)
  useEffect(() => {
    dernieres.current = mains
  }, [mains])
  useEffect(() => () => dernieres.current.forEach((p) => p && URL.revokeObjectURL(p.apercu)), [])
  useEffect(() => () => void (modelePerso && URL.revokeObjectURL(modelePerso.apercu)), [modelePerso])
  useEffect(() => {
    if (paiement) blocPaiement.current?.focus()
  }, [paiement])

  function garder(rang: 0 | 1, f: File) {
    const ancienne = mains[rang]
    if (ancienne) URL.revokeObjectURL(ancienne.apercu)
    const suivantes: [PhotoLocale | null, PhotoLocale | null] = [...mains]
    suivantes[rang] = { fichier: f, apercu: URL.createObjectURL(f) }
    setMains(suivantes)
    setCamera(null)
  }

  function envoyer(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    if (!nomModele) return setErreur(o.choisir)
    if (slug === "perso" && !modelePerso) return setErreur(e.erreurs.modele)
    if (!mains[0] && !mains[1]) return setErreur(o.photoManquante)
    if (payant) return setPaiement(true)
    lancer(false)
  }

  function lancer(paye: boolean) {
    const prises = mains.filter((p): p is PhotoLocale => !!p)
    if (!formulaire.current || prises.length === 0 || !nomModele) return
    const d = new FormData(formulaire.current)
    d.set("photo", prises[0].fichier)
    if (prises[1]) d.set("photo2", prises[1].fichier)
    if (slug === "perso" && modelePerso) d.set("modele_photo", modelePerso.fichier)
    if (paye) d.set("paiement", "accepte")
    const gratuit = !payant
    setPaiement(false)
    demarrer(async () => {
      const res = await creerEssaiOngles(d)
      if (res.erreur === "paiement") {
        setRestants(0)
        setPaiement(true)
        return
      }
      if (res.erreur || !res.id || !res.photos) {
        setErreur(e.erreurs[res.erreur ?? "photo"])
        return
      }
      setErreur(null)
      // Sans image, l'essai gratuit est rendu par le serveur.
      if (gratuit && (!res.rendu || res.rendu.resultat)) setRestants((n) => Math.max(0, n - 1))
      setResultat({ ...res, photos: res.photos, nom: nomModele })
    })
  }

  /** Même photo de main, autre modèle : retour au choix du modèle, les photos restent. */
  const blocModeles = useRef<HTMLFieldSetElement>(null)
  const versModeles = useRef(false)
  function autreModele() {
    versModeles.current = true
    setResultat(null)
    setSlug("")
    setPaiement(false)
  }
  useEffect(() => {
    if (!versModeles.current || resultat) return
    versModeles.current = false
    blocModeles.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    blocModeles.current?.querySelector("input")?.focus({ preventScroll: true })
  }, [resultat])

  function recommencer() {
    setResultat(null)
    mains.forEach((p) => p && URL.revokeObjectURL(p.apercu))
    setMains([null, null])
    setPaiement(false)
  }

  if (resultat) {
    const statut = resultat.rendu?.statut
    const explication = statut === "impossible" ? o.mainInvisible : statut === "infidele" ? o.infidele : statut === "echec" ? e.echecRendu : null
    const titre = o.resultatTitre.replace("{modele}", resultat.nom)
    return (
      <div className="animate-in space-y-5 duration-300 fade-in-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">{titre}</h2>
          <Badge variant="simulation">{e.simulation}</Badge>
        </div>
        <ul className={cn("grid gap-4", resultat.photos.length > 1 && "min-[520px]:grid-cols-2")}>
          {resultat.photos.map((src, i) => {
            const image = resultat.rendu?.photos[i]?.resultat ?? null
            const libelle = i === 0 ? e.vues.noms.main : e.vues.noms.main2
            return (
              <li key={src}>
                {image ? (
                  <AvantApres
                    libelle={`${e.comparer} · ${libelle}`}
                    className="mx-auto aspect-[3/4] w-full max-w-md"
                    // eslint-disable-next-line @next/next/no-img-element -- photo privée, servie avec le cookie de session
                    avant={<img src={src} alt={libelle} className="h-full w-full object-cover" />}
                    // eslint-disable-next-line @next/next/no-img-element -- rendu privé, servi avec le cookie de session
                    apres={<img src={image} alt={`${titre} · ${libelle}`} className="h-full w-full object-cover" />}
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element -- photo privée, servie avec le cookie de session
                  <img src={src} alt={libelle} className="mx-auto aspect-[4/5] w-full max-w-xs rounded-xl bg-muted object-cover" />
                )}
                {resultat.photos.length > 1 && <p className="mt-1.5 text-center text-[0.875rem] text-muted-foreground">{libelle}</p>}
              </li>
            )
          })}
        </ul>
        {resultat.rendu?.resultat && <p className="text-center text-[0.875rem] text-muted-foreground">{e.glisser}</p>}
        {resultat.plafond && (
          <p role="status" className="rounded-xl border border-border bg-secondary/60 px-4 py-3.5 text-[0.9375rem]">
            {e.plafondAtteint}
          </p>
        )}
        {explication && (
          <p role="status" className="rounded-xl border border-border bg-secondary/60 px-4 py-3.5 text-[0.9375rem]">
            {explication}
          </p>
        )}
        <p className="text-[0.875rem] text-muted-foreground">{resultat.rendu?.resultat ? o.resultatNoteRendu : o.resultatNote}</p>
        <div className="flex flex-wrap gap-2 border-t border-border pt-5">
          <Button onClick={autreModele}>{o.autreModele}</Button>
          <Button asChild variant="outline">
            <LienLocal href="/professionnels?service=ongles">{e.trouverPro}</LienLocal>
          </Button>
          <Button variant="outline" onClick={recommencer}>
            {o.autreMain}
          </Button>
          <Button asChild variant="ghost">
            <LienLocal href="/essai/mes-essais">{e.mesEssais}</LienLocal>
          </Button>
        </div>
      </div>
    )
  }

  const attente = enCours && nomModele
  const choix = [...modeles, { slug: "perso", nom: e.importModele.option, resume: e.importModele.aide }]
  return (
    <>
      {attente && <AttenteEssai coiffure={nomModele} etapes={o.etapes} duree={o.duree} />}
      {/* Caché sans être retiré pendant l'attente : les photos et les accords restent si l'essai échoue. */}
      <form ref={formulaire} onSubmit={envoyer} className={cn("space-y-5", attente && "hidden")}>
        <h2 className="text-lg font-bold">{o.formulaireTitre}</h2>

        <fieldset ref={blocModeles} className="scroll-mt-24">
          <legend className="mb-2 text-[0.9375rem] font-semibold">{o.modeles}</legend>
          {/* Photos des modèles, comme dans un catalogue : on choisit en voyant le modèle. */}
          <div className="grid grid-cols-2 gap-x-3 gap-y-4 min-[520px]:grid-cols-3">
            {choix.map((m) => {
              const actif = slug === m.slug
              return (
                <label key={m.slug} className="group cursor-pointer rounded-xl has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/30">
                  <input type="radio" name="modele" value={m.slug} checked={actif} onChange={() => setSlug(m.slug)} className="sr-only" />
                  <span
                    className={cn(
                      "relative block aspect-[4/5] overflow-hidden rounded-xl border-2 bg-muted transition-colors",
                      actif ? "border-accent-strong" : "border-transparent group-hover:border-input",
                      !m.photo && !actif && "border-dashed border-input",
                    )}
                  >
                    {m.photo ? (
                      <>
                        <Image src={m.photo.src} alt="" width={m.photo.largeur} height={m.photo.hauteur} sizes="(min-width: 520px) 12rem, 45vw" className="h-full w-full object-cover" />
                        <span className="absolute inset-x-1.5 bottom-1.5 truncate rounded-full bg-foreground/65 px-2 py-0.5 text-[0.8125rem] text-background">
                          {m.photo.auteur} · {m.photo.source}
                        </span>
                      </>
                    ) : (
                      <span className="flex h-full flex-col items-center justify-center gap-2 p-3 text-center text-[0.875rem] text-muted-foreground">
                        <ImageUpIcon aria-hidden="true" className="size-7" />
                        {m.resume}
                      </span>
                    )}
                    {actif && (
                      <span aria-hidden="true" className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-accent-strong text-background">
                        <CheckIcon className="size-4" strokeWidth={3} />
                      </span>
                    )}
                  </span>
                  <span className="mt-1.5 block text-[0.9375rem] leading-snug font-semibold">{m.nom}</span>
                </label>
              )
            })}
          </div>
        </fieldset>
        {slug === "perso" && (
          <div className="grid grid-cols-[1fr_6rem] items-start gap-3">
            <ImportModele photo={modelePerso} onChange={setModelePerso} />
            {modelePerso && (
              // eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:) du modèle importé
              <img src={modelePerso.apercu} alt={e.importModele.apercu} className="aspect-[4/5] w-full rounded-xl bg-muted object-cover" />
            )}
          </div>
        )}

        <ChoixCouleur nom="couleur" couleurs={COULEURS_ONGLES} valeur={couleur} onChange={setCouleur} />

        <div className="space-y-2">
          <p className="text-[0.9375rem] font-semibold">{o.photoTitre}</p>
          <p className="text-[0.875rem] text-muted-foreground">{o.deuxMains}</p>
          <p className="text-[0.875rem] text-muted-foreground">{o.conseil}</p>
          <ul className="grid grid-cols-2 gap-2 sm:max-w-sm">
            {([0, 1] as const).map((rang) => {
              const p = mains[rang]
              const libelle = rang === 0 ? o.main1 : o.main2
              return (
                <li key={rang}>
                  <button
                    type="button"
                    onClick={() => setCamera(rang)}
                    className={cn(
                      "relative flex aspect-[4/5] w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border bg-muted p-1.5 text-center outline-none transition-colors focus-visible:ring-4 focus-visible:ring-ring/30",
                      p ? "border-accent-strong" : "border-dashed border-input hover:border-accent-strong",
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:) avant l'envoi */}
                    {p && <img src={p.apercu} alt="" className="absolute inset-0 h-full w-full object-cover" />}
                    {!p && <HandIcon aria-hidden="true" className="size-5 text-muted-foreground" />}
                    <span className={cn("relative rounded-full px-2 py-0.5 text-[0.8125rem] leading-tight font-semibold", p && "bg-card/90 shadow-soft")}>
                      {libelle}
                      {p && <CheckIcon aria-hidden="true" className="ml-1 inline size-3.5 text-accent-strong" />}
                    </span>
                    {rang === 1 && !p && <span className="relative text-[0.8125rem] text-muted-foreground">{e.vues.facultatif}</span>}
                    <span className="sr-only">{p ? o.reprendre : o.prendre}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          {camera === null && !mains[0] && (
            <Button type="button" variant="outline" onClick={() => setCamera(0)}>
              <CameraIcon aria-hidden="true" />
              {o.prendre}
            </Button>
          )}
          {camera !== null && <Camera key={camera} vue="main" onPhoto={(f) => garder(camera, f)} onFermer={() => setCamera(null)} />}
        </div>

        <div className="space-y-1">
          <label className="flex min-h-11 cursor-pointer items-start gap-3 text-[0.9375rem]">
            <input type="checkbox" name="majeur" value="oui" required className="mt-1 size-5 shrink-0 accent-accent-strong" />
            {e.majeur}
          </label>
          <label className="flex min-h-11 cursor-pointer items-start gap-3 text-[0.9375rem]">
            <input type="checkbox" name="accordPhoto" value="oui" required className="mt-1 size-5 shrink-0 accent-accent-strong" />
            {e.accordPhoto}
          </label>
        </div>

        {erreur && (
          <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[0.9375rem] font-medium text-destructive">
            {erreur}
          </p>
        )}
        {paiement ? (
          <div ref={blocPaiement} tabIndex={-1} role="region" aria-labelledby="paiement-ongles" className="space-y-3 rounded-xl border border-border bg-secondary/60 px-4 py-4 outline-none">
            <p id="paiement-ongles" className="font-bold">
              {e.paiement.titre}
            </p>
            <p className="text-[0.9375rem]">{o.paiementTexte.replace("{prix}", prix)}</p>
            <p className="text-[0.875rem] text-muted-foreground">{test ? e.paiement.test : e.paiement.bientot}</p>
            <div className="flex flex-wrap gap-2">
              {test && (
                <Button type="button" size="lg" onClick={() => lancer(true)}>
                  {e.paiement.payer.replace("{prix}", prix)}
                </Button>
              )}
              <Button type="button" variant="ghost" onClick={() => setPaiement(false)}>
                {e.paiement.retour}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button type="submit" size="lg" disabled={enCours || (!mains[0] && !mains[1]) || !nomModele}>
              {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
              {enCours ? e.enCours : e.lancer}
            </Button>
            <p className="text-[0.875rem] text-muted-foreground">{test ? e.illimite : restants > 0 ? o.restants.replace("{n}", String(restants)) : o.plusDeGratuits}</p>
          </div>
        )}
      </form>
    </>
  )
}
