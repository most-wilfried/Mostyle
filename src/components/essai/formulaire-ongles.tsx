"use client"

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react"
import { CameraIcon, CheckIcon, LoaderCircleIcon, HandIcon } from "lucide-react"

import { creerEssaiOngles, type ResultatEssaiOngles } from "@/app/actions/essais"
import { AvantApres } from "@/components/accueil/avant-apres"
import { AttenteEssai } from "@/components/essai/attente-essai"
import { Camera } from "@/components/essai/prise-de-vues"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { LienLocal, useLangue } from "@/i18n/client"
import { PRIX_ESSAI } from "@/lib/prix-essais"
import { fcfa } from "@/lib/site"
import { cn } from "@/lib/utils"

export type ModeleOnglesChoix = { slug: string; nom: string; resume: string }

/*
 * Essai d'ongles : un modèle, une photo de la main prise en direct, les deux accords,
 * puis le résultat (seuls les ongles changent). Mêmes règles de paiement que la coiffure,
 * avec 2 essais gratuits comptés à part.
 */
export function FormulaireOngles({ modeles, gratuitsRestants, test = false }: { modeles: ModeleOnglesChoix[]; gratuitsRestants: number; test?: boolean }) {
  const { langue, t } = useLangue()
  const e = t.essaiPhoto
  const o = t.essaiOngles
  const [slug, setSlug] = useState("")
  const [photo, setPhoto] = useState<{ fichier: File; apercu: string } | null>(null)
  const [camera, setCamera] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [restants, setRestants] = useState(gratuitsRestants)
  const [paiement, setPaiement] = useState(false)
  const [resultat, setResultat] = useState<(ResultatEssaiOngles & { modele: ModeleOnglesChoix; photo: string }) | null>(null)
  const [enCours, demarrer] = useTransition()
  const formulaire = useRef<HTMLFormElement>(null)
  const blocPaiement = useRef<HTMLDivElement>(null)
  const modele = modeles.find((m) => m.slug === slug) ?? null
  const payant = restants === 0
  const prix = fcfa(PRIX_ESSAI.ongles, langue)

  // Libère l'aperçu local en le remplaçant ou en quittant la page.
  useEffect(() => () => void (photo && URL.revokeObjectURL(photo.apercu)), [photo])
  useEffect(() => {
    if (paiement) blocPaiement.current?.focus()
  }, [paiement])

  function garder(f: File) {
    setPhoto({ fichier: f, apercu: URL.createObjectURL(f) })
    setCamera(false)
  }

  function envoyer(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    if (!modele) return setErreur(o.choisir)
    if (!photo) return setErreur(o.photoManquante)
    if (payant) return setPaiement(true)
    lancer(false)
  }

  function lancer(paye: boolean) {
    if (!formulaire.current || !photo || !modele) return
    const d = new FormData(formulaire.current)
    d.set("photo", photo.fichier)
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
      if (res.erreur || !res.id || !res.photo) {
        setErreur(e.erreurs[res.erreur ?? "photo"])
        return
      }
      setErreur(null)
      // Sans image, l'essai gratuit est rendu par le serveur.
      if (gratuit && (!res.rendu || res.rendu.resultat)) setRestants((n) => Math.max(0, n - 1))
      setResultat({ ...res, photo: res.photo, modele })
    })
  }

  function recommencer() {
    setResultat(null)
    setPhoto(null)
    setPaiement(false)
  }

  if (resultat) {
    const image = resultat.rendu?.resultat ?? null
    const statut = resultat.rendu?.statut
    const explication = statut === "impossible" ? o.mainInvisible : statut === "infidele" ? o.infidele : statut === "echec" ? e.echecRendu : null
    return (
      <div className="animate-in space-y-5 duration-300 fade-in-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">{o.resultatTitre.replace("{modele}", resultat.modele.nom)}</h2>
          <Badge variant="simulation">{e.simulation}</Badge>
        </div>
        {image ? (
          <figure>
            <AvantApres
              libelle={e.comparer}
              className="mx-auto aspect-[3/4] w-full max-w-md"
              // eslint-disable-next-line @next/next/no-img-element -- photo privée, servie avec le cookie de session
              avant={<img src={resultat.photo} alt={o.photoTitre} className="h-full w-full object-cover" />}
              // eslint-disable-next-line @next/next/no-img-element -- rendu privé, servi avec le cookie de session
              apres={<img src={image} alt={o.resultatTitre.replace("{modele}", resultat.modele.nom)} className="h-full w-full object-cover" />}
            />
            <figcaption className="mt-1.5 text-center text-[0.875rem] text-muted-foreground">{e.glisser}</figcaption>
          </figure>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element -- photo privée, servie avec le cookie de session */}
              <img src={resultat.photo} alt={o.photoTitre} className="aspect-[4/5] w-full rounded-xl bg-muted object-cover" />
              <figcaption className="mt-1.5 text-[0.875rem] text-muted-foreground">{o.photoTitre}</figcaption>
            </figure>
            <figure>
              <CadreModele nom={resultat.modele.nom} />
              <figcaption className="mt-1.5 text-[0.875rem] text-muted-foreground">
                {e.modele} : {resultat.modele.nom}
              </figcaption>
            </figure>
          </div>
        )}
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
        <p className="text-[0.875rem] text-muted-foreground">{image ? o.resultatNoteRendu : o.resultatNote}</p>
        <div className="flex flex-wrap gap-2 border-t border-border pt-5">
          <Button asChild>
            <LienLocal href="/professionnels">{e.trouverPro}</LienLocal>
          </Button>
          <Button variant="outline" onClick={recommencer}>
            {e.autreEssai}
          </Button>
          <Button asChild variant="ghost">
            <LienLocal href="/essai/mes-essais">{e.mesEssais}</LienLocal>
          </Button>
        </div>
      </div>
    )
  }

  const attente = enCours && modele
  return (
    <>
      {attente && <AttenteEssai coiffure={modele.nom} etapes={o.etapes} duree={o.duree} />}
      {/* Caché sans être retiré pendant l'attente : la photo et les accords restent si l'essai échoue. */}
      <form ref={formulaire} onSubmit={envoyer} className={cn("space-y-5", attente && "hidden")}>
        <h2 className="text-lg font-bold">{o.formulaireTitre}</h2>

        <fieldset>
          <legend className="mb-2 text-[0.9375rem] font-semibold">{o.modeles}</legend>
          <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
            {modeles.map((m) => (
              <label
                key={m.slug}
                className={cn(
                  "flex min-h-11 cursor-pointer items-start gap-2.5 rounded-xl border px-3 py-2.5 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/30",
                  slug === m.slug ? "border-accent-strong bg-secondary" : "border-border bg-card hover:border-accent-strong/40",
                )}
              >
                <input type="radio" name="modele" value={m.slug} checked={slug === m.slug} onChange={() => setSlug(m.slug)} className="sr-only" />
                <span
                  aria-hidden="true"
                  className={cn("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border", slug === m.slug ? "border-accent-strong bg-accent-strong text-background" : "border-input")}
                >
                  {slug === m.slug && <CheckIcon className="size-3" strokeWidth={3} />}
                </span>
                <span>
                  <span className="block text-[0.9375rem] font-semibold">{m.nom}</span>
                  <span className="block text-[0.875rem] text-muted-foreground">{m.resume}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="space-y-2">
          <p className="text-[0.9375rem] font-semibold">{o.photoTitre}</p>
          <p className="text-[0.875rem] text-muted-foreground">{o.conseil}</p>
          {photo && !camera && (
            // eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:) avant l'envoi
            <img src={photo.apercu} alt={e.vues.apercuAlt.replace("{vue}", e.vues.noms.main)} className="aspect-[4/5] w-40 rounded-xl bg-muted object-cover" />
          )}
          {!camera && (
            <Button type="button" variant="outline" onClick={() => setCamera(true)}>
              <CameraIcon aria-hidden="true" />
              {photo ? o.reprendre : o.prendre}
            </Button>
          )}
          {camera && <Camera vue="main" onPhoto={garder} onFermer={() => setCamera(false)} />}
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
            <Button type="submit" size="lg" disabled={enCours || !photo || !modele}>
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

/** Cadre du modèle quand il n'a pas encore de photo. */
function CadreModele({ nom }: { nom: string }) {
  const { t } = useLangue()
  return (
    <span role="img" aria-label={nom} className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 rounded-xl bg-muted p-3 text-center text-muted-foreground">
      <HandIcon aria-hidden="true" className="size-7" strokeWidth={1.5} />
      <span className="text-sm font-semibold">{nom}</span>
      <span className="text-[0.8125rem]">{t.essaiOngles.photoAVenir}</span>
    </span>
  )
}
