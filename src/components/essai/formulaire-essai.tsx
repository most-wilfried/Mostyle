"use client"

import { useEffect, useState, useTransition, type ChangeEvent, type FormEvent } from "react"
import Image from "next/image"
import { CameraIcon, ImagesIcon, LoaderCircleIcon, ScissorsIcon } from "lucide-react"

import { creerEssai } from "@/app/actions/essais"
import type { Rendu } from "@/lib/rendu-essai"
import { AvantApres } from "@/components/accueil/avant-apres"
import { AttenteEssai } from "@/components/essai/attente-essai"
import { ChoixPresentation } from "@/components/essai/choix-presentation"
import { ExplicationRendu } from "@/components/essai/explication-rendu"
import { Champ } from "@/components/formulaires/champ"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { LienLocal, useLangue } from "@/i18n/client"
import { reduirePhoto } from "@/lib/image-navigateur"
import { cn } from "@/lib/utils"

const TYPES_PHOTO = "image/jpeg,image/png,image/webp"

export type CoiffureChoix = { slug: string; nom: string; photo: { src: string; largeur: number; hauteur: number } | null }

/*
 * Essai sur photo : coiffure, photo de face, deux accords, puis le résultat (simulation)
 * et la question sur la présentation des coiffures.
 */
export function FormulaireEssai({
  coiffures,
  initiale,
  gratuitsRestants,
  illimite = false,
}: {
  coiffures: CoiffureChoix[]
  initiale: string | null
  gratuitsRestants: number
  /** Compte de test : pas de limite d'essais. */
  illimite?: boolean
}) {
  const { langue, t } = useLangue()
  const e = t.essaiPhoto
  const [slug, setSlug] = useState(initiale ?? "")
  const [photo, setPhoto] = useState<{ fichier: File; apercu: string } | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)
  const [restants, setRestants] = useState(gratuitsRestants)
  const [resultat, setResultat] = useState<{ id: string; apercu: string; rendu: Rendu | null; coiffure: CoiffureChoix } | null>(null)
  const [supprime, setSupprime] = useState(false)
  const [enCours, demarrer] = useTransition()
  const coiffure = coiffures.find((c) => c.slug === slug) ?? null

  // Libère l'aperçu local quand il n'est plus affiché.
  useEffect(() => () => void (photo && URL.revokeObjectURL(photo.apercu)), [photo])

  async function choisir(f: File | undefined) {
    if (!f) return
    const reduit = await reduirePhoto(f, 1280)
    setPhoto({ fichier: reduit, apercu: URL.createObjectURL(reduit) })
  }

  // Vide le champ après lecture : la même photo peut être choisie à nouveau.
  function choisirDepuis(ev: ChangeEvent<HTMLInputElement>) {
    void choisir(ev.target.files?.[0])
    ev.target.value = ""
  }

  function envoyer(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    if (!photo) return setErreur(e.erreurs.photo)
    const d = new FormData(ev.currentTarget)
    d.set("photo", photo.fichier)
    demarrer(async () => {
      const res = await creerEssai(d)
      if (res.erreur || !res.id || !res.photo || !coiffure) {
        setErreur(e.erreurs[res.erreur ?? "photo"])
        if (res.erreur === "credits") setRestants(0)
        return
      }
      setErreur(null)
      // Sans image (coiffure irréalisable ou échec), l'essai gratuit est rendu par le serveur.
      if (!illimite && (!res.rendu || res.rendu.resultat)) setRestants((n) => Math.max(0, n - 1))
      // La photo enregistrée (sans métadonnées) remplace l'aperçu local.
      setResultat({ id: res.id, apercu: res.photo, rendu: res.rendu ?? null, coiffure })
    })
  }

  function recommencer() {
    setResultat(null)
    setSupprime(false)
    setPhoto(null)
  }

  const image = resultat?.rendu?.resultat ?? null
  const suggestions = (resultat?.rendu?.suggestions ?? []).flatMap((s) => coiffures.filter((c) => c.slug === s))

  if (resultat)
    return (
      <div className="animate-in space-y-5 duration-300 fade-in-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">{e.resultatTitre.replace("{coiffure}", resultat.coiffure.nom)}</h2>
          <Badge variant="simulation">{e.simulation}</Badge>
        </div>
        {supprime ? (
          <p role="status" className="rounded-xl border border-border bg-card px-4 py-3">
            {e.supprime}
          </p>
        ) : (
          <>
            {image ? (
              <figure>
                <AvantApres
                  libelle={e.comparer}
                  className="mx-auto aspect-[3/4] w-full max-w-md"
                  // eslint-disable-next-line @next/next/no-img-element -- photo privée, servie avec le cookie de session
                  avant={<img src={resultat.apercu} alt={e.photo} className="h-full w-full object-cover" />}
                  // eslint-disable-next-line @next/next/no-img-element -- rendu privé, servi avec le cookie de session
                  apres={<img src={image} alt={e.resultatTitre.replace("{coiffure}", resultat.coiffure.nom)} className="h-full w-full object-cover" />}
                />
                <figcaption className="mt-1.5 text-center text-[0.875rem] text-muted-foreground">{e.glisser}</figcaption>
              </figure>
            ) : (
            <div className="grid grid-cols-2 gap-3">
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element -- photo privée, servie avec le cookie de session */}
                <img src={resultat.apercu} alt={e.photo} className="aspect-[4/5] w-full rounded-xl bg-muted object-cover" />
                <figcaption className="mt-1.5 text-[0.875rem] text-muted-foreground">{e.photo}</figcaption>
              </figure>
              <figure>
                <Modele coiffure={resultat.coiffure} />
                <figcaption className="mt-1.5 text-[0.875rem] text-muted-foreground">
                  {e.modele} : {resultat.coiffure.nom}
                </figcaption>
              </figure>
            </div>
            )}
            {resultat.rendu && (
              <ExplicationRendu
                statut={resultat.rendu.statut}
                message={langue === "fr" ? resultat.rendu.messageFr : resultat.rendu.messageEn}
                suggestions={suggestions}
              />
            )}
            <p className="text-[0.875rem] text-muted-foreground">{image ? e.resultatNoteRendu : e.resultatNote}</p>
            <div className="border-t border-border pt-5">
              <ChoixPresentation essaiId={resultat.id} accord={null} compact={!image && !!resultat.rendu} onSupprime={() => setSupprime(true)} />
            </div>
          </>
        )}
        <div className="flex flex-wrap gap-2 border-t border-border pt-5">
          <Button asChild>
            <LienLocal href="/professionnels">{e.trouverPro}</LienLocal>
          </Button>
          {restants > 0 && (
            <Button variant="outline" onClick={recommencer}>
              {e.autreEssai}
            </Button>
          )}
          <Button asChild variant="ghost">
            <LienLocal href="/essai/mes-essais">{e.mesEssais}</LienLocal>
          </Button>
        </div>
      </div>
    )

  const attente = enCours && photo && coiffure
  return (
    <>
      {attente && <AttenteEssai photo={photo.apercu} coiffure={coiffure.nom} />}
      {/* Caché sans être retiré pendant l'attente : la photo et les accords restent si l'essai échoue. */}
      <form onSubmit={envoyer} className={cn("space-y-5", attente && "hidden")}>
        <h2 className="text-lg font-bold">{e.formulaireTitre}</h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Champ id="coiffure" label={e.coiffure}>
              <select
                id="coiffure"
                name="coiffure"
                required
                value={slug}
                onChange={(ev) => setSlug(ev.target.value)}
                className="h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20"
              >
                <option value="" disabled>
                  {e.choisirCoiffure}
                </option>
                {coiffures.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.nom}
                  </option>
                ))}
              </select>
            </Champ>
            {coiffure && <Modele coiffure={coiffure} />}
          </div>
          <div className="space-y-2">
            <p className="text-[0.9375rem] font-semibold">{e.photo}</p>
            <label
              className={cn(
                "relative flex aspect-[4/5] cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden rounded-xl border border-dashed bg-muted p-3 text-center transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/20",
                photo ? "border-accent-strong" : "border-input hover:border-accent-strong",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:) avant l'envoi */}
              {photo && <img src={photo.apercu} alt="" className="absolute inset-0 h-full w-full animate-in object-cover duration-300 fade-in-0" />}
              {/* Sans « capture » : le téléphone propose l'appareil photo ou la galerie. */}
              <input type="file" accept={TYPES_PHOTO} className="sr-only" onChange={choisirDepuis} />
              {!photo && <CameraIcon aria-hidden="true" className="size-6 text-muted-foreground" />}
              <span className={cn("relative rounded-full px-2.5 py-0.5 text-[0.8125rem] font-semibold", photo && "bg-card/90 whitespace-nowrap shadow-soft")}>
                {photo ? e.changerPhoto : e.choisirPhoto}
              </span>
            </label>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className={cn(buttonVariants({ variant: "outline", size: "sm" }), "cursor-pointer has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/30")}>
            <input type="file" accept={TYPES_PHOTO} capture="user" className="sr-only" onChange={choisirDepuis} />
            <CameraIcon aria-hidden="true" />
            {e.prendrePhoto}
          </label>
          <label className={cn(buttonVariants({ variant: "outline", size: "sm" }), "cursor-pointer has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/30")}>
            <input type="file" accept={TYPES_PHOTO} className="sr-only" onChange={choisirDepuis} />
            <ImagesIcon aria-hidden="true" />
            {e.importerPhoto}
          </label>
        </div>
        <p className="text-[0.8125rem] text-muted-foreground">{e.photoAide}</p>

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
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button type="submit" size="lg" disabled={enCours || restants === 0}>
            {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
            {enCours ? e.enCours : e.lancer}
          </Button>
          <p className="text-[0.875rem] text-muted-foreground">{illimite ? e.illimite : restants > 0 ? e.restants.replace("{n}", String(restants)) : e.plusDeGratuits}</p>
        </div>
      </form>
    </>
  )
}

function Modele({ coiffure }: { coiffure: CoiffureChoix }) {
  if (!coiffure.photo)
    return (
      <span role="img" aria-label={coiffure.nom} className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 rounded-xl bg-muted p-3 text-center text-muted-foreground">
        <ScissorsIcon aria-hidden="true" className="size-7" strokeWidth={1.5} />
        <span className="text-sm font-semibold">{coiffure.nom}</span>
      </span>
    )
  return (
    <Image
      src={coiffure.photo.src}
      alt={coiffure.nom}
      width={coiffure.photo.largeur}
      height={coiffure.photo.hauteur}
      sizes="(min-width: 768px) 16rem, 45vw"
      className="aspect-[4/5] w-full animate-in rounded-xl object-cover duration-300 fade-in-0"
    />
  )
}
