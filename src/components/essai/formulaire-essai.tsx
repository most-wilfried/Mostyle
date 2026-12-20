"use client"

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react"
import Image from "next/image"
import { LoaderCircleIcon, ScissorsIcon } from "lucide-react"

import { creerEssai } from "@/app/actions/essais"
import type { Rendu } from "@/lib/rendu-essai"
import { AvantApres } from "@/components/accueil/avant-apres"
import { AttenteEssai } from "@/components/essai/attente-essai"
import { ChoixCouleur } from "@/components/essai/choix-couleur"
import { ChoixPresentation } from "@/components/essai/choix-presentation"
import { ExplicationRendu } from "@/components/essai/explication-rendu"
import { ImportModele, useModeleDepart, type PhotoLocale } from "@/components/essai/import-modele"
import { PriseDeVues, VUES, VUES_REQUISES, type Photos } from "@/components/essai/prise-de-vues"
import { Champ } from "@/components/formulaires/champ"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { COULEURS_CHEVEUX } from "@/data/couleurs"
import { LienLocal, useLangue } from "@/i18n/client"
import { PRIX_ESSAI } from "@/lib/prix-essais"
import { fcfa } from "@/lib/site"
import { cn } from "@/lib/utils"

export type CoiffureChoix = {
  slug: string
  nom: string
  photo: { src: string; largeur: number; hauteur: number } | null
  /** La question sur la barbe est posée (coiffures pour hommes, ou avec un travail de la barbe). */
  barbe: boolean
}

/*
 * Essai sur photo : coiffure, photos prises en direct (face obligatoire ; profils, dessus et arrière facultatifs), deux accords, puis le résultat (simulation)
 * et la question sur la présentation des coiffures.
 */
export function FormulaireEssai({
  coiffures,
  initiale,
  gratuitsRestants,
  test = false,
  modeleDepart = null,
}: {
  coiffures: CoiffureChoix[]
  initiale: string | null
  /** Photo d'une réalisation, posée comme modèle importé (coiffure "perso"). */
  modeleDepart?: string | null
  gratuitsRestants: number
  /** Compte de test : la demande de paiement s'affiche, puis passe (paiement simulé). */
  test?: boolean
}) {
  const { langue, t } = useLangue()
  const e = t.essaiPhoto
  const [slug, setSlug] = useState(initiale ?? "")
  const [photos, setPhotos] = useState<Photos>({})
  const photo = photos.face ?? null
  const [erreur, setErreur] = useState<string | null>(null)
  const [restants, setRestants] = useState(gratuitsRestants)
  const [barbe, setBarbe] = useState<"garder" | "modele">("garder")
  const [contour, setContour] = useState<"garder" | "modele">("garder")
  const [toutes, setToutes] = useState(false)
  const [couleur, setCouleur] = useState("")
  /** Modèle importé par la personne (coiffure "perso"). */
  const [modelePerso, setModelePerso] = useState<PhotoLocale | null>(null)
  useModeleDepart(modeleDepart, setModelePerso)
  /** Étape de paiement ouverte (essai sur plusieurs vues, ou plus d'essai gratuit). */
  const [paiement, setPaiement] = useState(false)
  const formulaire = useRef<HTMLFormElement>(null)
  const blocPaiement = useRef<HTMLDivElement>(null)
  const [resultat, setResultat] = useState<{
    id: string
    apercu: string
    vues: string[]
    rendu: Rendu | null
    plafond: boolean
    toutes: boolean
    coiffure: CoiffureChoix
  } | null>(null)
  const [supprime, setSupprime] = useState(false)
  const [enCours, demarrer] = useTransition()
  const coiffure: CoiffureChoix | null =
    slug === "perso" ? { slug: "perso", nom: e.importModele.nom, photo: null, barbe: true } : (coiffures.find((c) => c.slug === slug) ?? null)

  // Libère les aperçus locaux en quittant la page.
  const dernieres = useRef(photos)
  useEffect(() => {
    dernieres.current = photos
  }, [photos])
  useEffect(() => () => Object.values(dernieres.current).forEach((p) => p && URL.revokeObjectURL(p.apercu)), [])

  // Aperçu du modèle importé : libéré quand il est remplacé ou en quittant la page.
  useEffect(() => () => void (modelePerso && URL.revokeObjectURL(modelePerso.apercu)), [modelePerso])

  // L'étape de paiement prend le focus : elle est annoncée et lue tout de suite.
  useEffect(() => {
    if (paiement) blocPaiement.current?.focus()
  }, [paiement])

  function envoyer(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    if (VUES_REQUISES.some((v) => !photos[v])) return setErreur(e.erreurs.vues)
    if (slug === "perso" && !modelePerso) return setErreur(e.erreurs.modele)
    // Essai payant : l'étape de paiement s'affiche d'abord.
    if (payant) return setPaiement(true)
    lancer(false)
  }

  function lancer(paye: boolean) {
    if (!formulaire.current) return
    const d = new FormData(formulaire.current)
    for (const v of VUES) {
      const p = photos[v]
      if (p) d.set(v === "face" ? "photo" : `vue_${v}`, p.fichier)
    }
    if (paye) d.set("paiement", "accepte")
    if (slug === "perso" && modelePerso) d.set("modele_photo", modelePerso.fichier)
    const gratuit = !payant
    setPaiement(false)
    demarrer(async () => {
      const res = await creerEssai(d)
      if (res.erreur === "paiement") {
        setRestants(0)
        setPaiement(true)
        return
      }
      if (res.erreur || !res.id || !res.photo || !coiffure) {
        setErreur(e.erreurs[res.erreur ?? "photo"])
        return
      }
      setErreur(null)
      // Sans image (coiffure irréalisable ou échec), l'essai gratuit est rendu par le serveur.
      if (gratuit && (!res.rendu || res.rendu.resultat)) setRestants((n) => Math.max(0, n - 1))
      // La photo enregistrée (sans métadonnées) remplace l'aperçu local.
      setResultat({ id: res.id, apercu: res.photo, vues: res.vues ?? [], rendu: res.rendu ?? null, plafond: res.plafond === true, toutes: plusieursVues, coiffure })
    })
  }

  function recommencer() {
    setResultat(null)
    setSupprime(false)
    setToutes(false)
    setPaiement(false)
    Object.values(photos).forEach((p) => p && URL.revokeObjectURL(p.apercu))
    setPhotos({})
  }

  const image = resultat?.rendu?.resultat ?? null
  const rendues = resultat?.rendu?.vues ?? []
  const nonRendues = (resultat?.vues ?? []).filter((src) => !rendues.some((r) => r.vue === nomVue(src)))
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
                <Modele coiffure={resultat.coiffure} apercu={modelePerso?.apercu} />
                <figcaption className="mt-1.5 text-[0.875rem] text-muted-foreground">
                  {e.modele} : {resultat.coiffure.nom}
                </figcaption>
              </figure>
            </div>
            )}
            {rendues.length > 0 && (
              <div className="space-y-2">
                <p className="text-[0.9375rem] font-semibold">{e.vuesRendues}</p>
                <ul className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
                  {rendues.map((r) => {
                    const avant = resultat.vues.find((src) => nomVue(src) === r.vue) ?? r.resultat
                    return (
                      <li key={r.vue}>
                        <AvantApres
                          libelle={`${e.comparer} · ${e.vues.noms[r.vue]}`}
                          className="aspect-[3/4] w-full"
                          // eslint-disable-next-line @next/next/no-img-element -- photo privée, servie avec le cookie de session
                          avant={<img src={avant} alt={e.vues.noms[r.vue]} className="h-full w-full object-cover" />}
                          // eslint-disable-next-line @next/next/no-img-element -- rendu privé, servi avec le cookie de session
                          apres={<img src={r.resultat} alt={`${e.resultatTitre.replace("{coiffure}", resultat.coiffure.nom)} · ${e.vues.noms[r.vue]}`} className="h-full w-full object-cover" />}
                        />
                        <p className="mt-1.5 text-center text-[0.875rem] text-muted-foreground">{e.vues.noms[r.vue]}</p>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
            {nonRendues.length > 0 && (
              <div className="space-y-2">
                <p className="text-[0.9375rem] font-semibold">{e.vues.autresVues}</p>
                {resultat.toutes && image && <p className="text-[0.875rem] text-muted-foreground">{e.vueNonRendue}</p>}
                <ul className="grid grid-cols-4 gap-2">
                  {nonRendues.map((src) => (
                    <li key={src}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- photo privée, servie avec le cookie de session */}
                      <img src={src} alt={e.vues.noms[nomVue(src)]} className="aspect-[4/5] w-full rounded-lg bg-muted object-cover" />
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {resultat.plafond && (
              <p role="status" className="rounded-xl border border-border bg-secondary/60 px-4 py-3.5 text-[0.9375rem]">
                {e.plafondAtteint}
              </p>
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
          <Button variant="outline" onClick={recommencer}>
            {e.autreEssai}
          </Button>
          <Button asChild variant="ghost">
            <LienLocal href="/essai/mes-essais">{e.mesEssais}</LienLocal>
          </Button>
        </div>
      </div>
    )

  const autresVues = VUES.filter((v) => v !== "face" && photos[v]).length
  const plusieursVues = toutes && autresVues > 0
  const payant = plusieursVues || restants === 0
  const prix = fcfa(plusieursVues ? PRIX_ESSAI.coiffureVues : PRIX_ESSAI.coiffure, langue)
  const attente = enCours && photo && coiffure
  return (
    <>
      {attente && <AttenteEssai coiffure={coiffure.nom} plusieursVues={plusieursVues} />}
      {/* Caché sans être retiré pendant l'attente : la photo et les accords restent si l'essai échoue. */}
      <form ref={formulaire} onSubmit={envoyer} className={cn("space-y-5", attente && "hidden")}>
        <h2 className="text-lg font-bold">{e.formulaireTitre}</h2>
        <div className="grid grid-cols-[1fr_7rem] items-start gap-3 sm:grid-cols-[1fr_9rem]">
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
              <option value="perso">{e.importModele.option}</option>
              {coiffures.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.nom}
                </option>
              ))}
            </select>
          </Champ>
          {coiffure && <Modele coiffure={coiffure} apercu={modelePerso?.apercu} />}
        </div>
        {slug === "perso" && <ImportModele photo={modelePerso} onChange={setModelePerso} />}
        <PriseDeVues photos={photos} onChange={setPhotos} />

        {coiffure?.barbe && (
          <Choix nom="barbe" titre={e.choix.barbeTitre} valeur={barbe} onChange={setBarbe} options={[["garder", e.choix.barbe.garder], ["modele", e.choix.barbe.modele]]} />
        )}
        <Choix nom="contour" titre={e.choix.contourTitre} valeur={contour} onChange={setContour} options={[["garder", e.choix.contour.garder], ["modele", e.choix.contour.modele]]} />
        <ChoixCouleur nom="couleur" couleurs={COULEURS_CHEVEUX} valeur={couleur} onChange={setCouleur} />
        {autresVues > 0 && (
          <Choix
            nom="rendu"
            titre={e.choix.renduTitre}
            valeur={plusieursVues ? "toutes" : "face"}
            onChange={(v) => setToutes(v === "toutes")}
            options={[
              ["face", e.choix.rendu.face],
              ["toutes", e.choix.rendu.toutes.replace("{n}", String(autresVues + 1)).replace("{prix}", fcfa(PRIX_ESSAI.coiffureVues, langue))],
            ]}
            aide={e.choix.renduAide}
          />
        )}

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
          <div ref={blocPaiement} tabIndex={-1} role="region" aria-labelledby="paiement-titre" className="space-y-3 rounded-xl border border-border bg-secondary/60 px-4 py-4 outline-none">
            <p id="paiement-titre" className="font-bold">
              {e.paiement.titre}
            </p>
            <p className="text-[0.9375rem]">{(plusieursVues ? e.paiement.vues : e.paiement.plusDeGratuits).replace("{prix}", prix)}</p>
            <p className="text-[0.875rem] text-muted-foreground">{test ? e.paiement.test : e.paiement.bientot}</p>
            <div className="flex flex-wrap gap-2">
              {test && (
                <Button type="button" size="lg" onClick={() => lancer(true)}>
                  {e.paiement.payer.replace("{prix}", prix)}
                </Button>
              )}
              {plusieursVues && restants > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setToutes(false)
                    setPaiement(false)
                  }}
                >
                  {e.paiement.faceSeule}
                </Button>
              )}
              <Button type="button" variant="ghost" onClick={() => setPaiement(false)}>
                {e.paiement.retour}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button type="submit" size="lg" disabled={enCours || VUES_REQUISES.some((v) => !photos[v])}>
              {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
              {enCours ? e.enCours : e.lancer}
            </Button>
            <p className="text-[0.875rem] text-muted-foreground">{test ? e.illimite : restants > 0 ? e.restants.replace("{n}", String(restants)) : e.plusDeGratuits}</p>
          </div>
        )}
      </form>
    </>
  )
}

/** Question à choix unique, en pilules (boutons radio). */
function Choix<T extends string>({
  nom,
  titre,
  valeur,
  options,
  onChange,
  aide,
}: {
  nom: string
  titre: string
  valeur: T
  options: Array<[T, string]>
  onChange: (v: T) => void
  aide?: string
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-[0.9375rem] font-semibold">{titre}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([v, libelle]) => (
          <label
            key={v}
            className={cn(
              "inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-[0.875rem] font-semibold transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/30",
              valeur === v ? "border-accent-strong bg-secondary" : "border-border bg-card hover:border-accent-strong/40",
            )}
          >
            <input type="radio" name={nom} value={v} checked={valeur === v} onChange={() => onChange(v)} className="sr-only" />
            {libelle}
          </label>
        ))}
      </div>
      {aide && <p className="mt-2 text-[0.875rem] text-muted-foreground">{aide}</p>}
    </fieldset>
  )
}

function Modele({ coiffure, apercu }: { coiffure: CoiffureChoix; apercu?: string }) {
  const { t } = useLangue()
  if (coiffure.slug === "perso" && apercu)
    // eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:) du modèle importé
    return <img src={apercu} alt={t.essaiPhoto.importModele.apercu} className="aspect-[4/5] w-full rounded-xl bg-muted object-cover" />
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

/** Nom de la vue à partir du chemin de sa photo (…/<id>-<vue>.webp). */
function nomVue(src: string) {
  const v = src.slice(src.lastIndexOf("-") + 1, -".webp".length)
  return (VUES as readonly string[]).includes(v) ? (v as (typeof VUES)[number]) : "face"
}
