"use client"

import { useState, useTransition, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { CameraIcon, CheckCircle2Icon, LoaderCircleIcon, PlusIcon, SparklesIcon, Trash2Icon } from "lucide-react"

import { ajouterRealisation, supprimerRealisation } from "@/app/actions/realisations"
import { Champ } from "@/components/formulaires/champ"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { VisionneuseVues, type PhotoVue } from "@/components/vues/visionneuse-vues"
import { vuesPour, type Service, type Vue } from "@/data/services"
import { useLangue } from "@/i18n/client"
import { fcfa } from "@/lib/site"
import { cn } from "@/lib/utils"

type Realisation = { id: string; titre: string; service: Service; description: string | null; prix: number | null; vues: PhotoVue[] }

/** Réduit la photo dans le navigateur (1600 px, JPEG) : moins de données mobiles à envoyer. */
async function reduire(fichier: File): Promise<File> {
  try {
    const image = await createImageBitmap(fichier, { imageOrientation: "from-image" })
    const ratio = Math.min(1, 1600 / Math.max(image.width, image.height))
    const toile = document.createElement("canvas")
    toile.width = Math.round(image.width * ratio)
    toile.height = Math.round(image.height * ratio)
    toile.getContext("2d")?.drawImage(image, 0, 0, toile.width, toile.height)
    const blob = await new Promise<Blob | null>((r) => toile.toBlob(r, "image/jpeg", 0.85))
    return blob ? new File([blob], "photo.jpg", { type: "image/jpeg" }) : fichier
  } catch {
    return fichier // le serveur dira si le format n'est pas accepté
  }
}

export function CatalogueRealisations({ services, coiffures, realisations }: { services: Service[]; coiffures: { slug: string; nom: string }[]; realisations: Realisation[] }) {
  const { langue, t } = useLangue()
  const r = t.realisations
  const router = useRouter()
  const [ouvert, setOuvert] = useState(realisations.length === 0)
  const [service, setService] = useState<Service>(services[0] ?? "coiffure")
  const [photos, setPhotos] = useState<Partial<Record<Vue, { fichier: File; apercu: string }>>>({})
  const [erreur, setErreur] = useState<string | null>(null)
  const [succes, setSucces] = useState(false)
  const [enCours, demarrer] = useTransition()
  const [presentation, setPresentation] = useState<string | null>(null)
  const vues = vuesPour(service)
  const aide = vues.length > 1 ? r.photosAide.plusieurs : vues[0] === "main" ? r.photosAide.main : vues[0] === "pied" ? r.photosAide.pied : r.photosAide.visage

  async function choisir(vue: Vue, f: File | undefined) {
    if (!f) return
    const reduit = await reduire(f)
    setPhotos((p) => {
      if (p[vue]) URL.revokeObjectURL(p[vue]!.apercu)
      return { ...p, [vue]: { fichier: reduit, apercu: URL.createObjectURL(reduit) } }
    })
  }

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    for (const v of vues) d.delete(`photo-${v}`)
    for (const v of vues) if (photos[v]) d.set(`photo-${v}`, photos[v]!.fichier)
    const formulaire = e.currentTarget
    demarrer(async () => {
      const res = await ajouterRealisation(d)
      if (res.erreur) {
        setErreur(r.erreurs[res.erreur])
        setSucces(false)
        return
      }
      setErreur(null)
      setSucces(true)
      setPhotos({})
      formulaire.reset()
      setOuvert(false)
      router.refresh()
    })
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      {succes && (
        <p role="status" className="flex animate-in items-center gap-2 rounded-xl border border-mint bg-mint/50 px-4 py-3 font-semibold duration-300 fade-in-0">
          <CheckCircle2Icon aria-hidden="true" className="size-5 text-mint-strong" />
          {r.ajoutee}
        </p>
      )}

      {ouvert ? (
        <form onSubmit={envoyer} className="animate-in space-y-5 rounded-2xl border border-border bg-card p-5 duration-300 fade-in-0 slide-in-from-top-2 sm:p-6">
          <h2 className="text-lg font-bold">{r.ajouter}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Champ id="titre" label={r.titreChamp}>
              <Input id="titre" name="titre" maxLength={80} placeholder={r.titreExemple} required />
            </Champ>
            <Champ id="service" label={r.prestation}>
              <select
                id="service"
                name="service"
                value={service}
                onChange={(e) => {
                  setService(e.target.value as Service)
                  setPhotos({})
                }}
                className="h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20"
              >
                {services.map((s) => (
                  <option key={s} value={s}>
                    {t.services.noms[s]}
                  </option>
                ))}
              </select>
            </Champ>
            {(service === "coiffure" || service === "barbier") && (
              <Champ id="coiffure" label={r.coiffure}>
                <select id="coiffure" name="coiffure" className="h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20">
                  <option value="">{r.aucune}</option>
                  {coiffures.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.nom}
                    </option>
                  ))}
                </select>
              </Champ>
            )}
            <Champ id="prix" label={r.prix}>
              <Input id="prix" name="prix" type="number" min={0} step={500} inputMode="numeric" />
            </Champ>
          </div>
          <Champ id="description" label={r.description}>
            <textarea id="description" name="description" maxLength={600} rows={3} className="w-full rounded-lg border border-input bg-card px-4 py-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20" />
          </Champ>

          <fieldset>
            <legend className="text-[0.9375rem] font-semibold">{r.photos}</legend>
            <p className="text-[0.8125rem] text-muted-foreground">{aide}</p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {vues.map((vue, i) => {
                const p = photos[vue]
                return (
                  <label
                    key={vue}
                    className={cn(
                      "group relative flex aspect-[4/5] cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-2xl border border-dashed bg-muted text-center transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/20",
                      p ? "border-accent-strong" : "border-input hover:border-accent-strong",
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:) avant l'envoi */}
                    {p && <img src={p.apercu} alt="" className="absolute inset-0 h-full w-full animate-in object-cover duration-300 fade-in-0" />}
                    <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="sr-only" onChange={(e) => choisir(vue, e.target.files?.[0])} />
                    {!p && <CameraIcon aria-hidden="true" className="size-6 text-muted-foreground" />}
                    <span className={cn("relative rounded-full px-2.5 py-0.5 text-[0.8125rem] font-semibold", p && "bg-card/90 shadow-soft")}>
                      {t.vues[vue]}
                      {i === 0 && <span className="text-muted-foreground"> · {r.obligatoire}</span>}
                    </span>
                    {!p && <span className="text-[0.75rem] text-muted-foreground">{r.choisirPhoto}</span>}
                  </label>
                )
              })}
            </div>
          </fieldset>

          <label className="flex min-h-11 cursor-pointer items-start gap-3 text-[0.9375rem]">
            <input type="checkbox" name="accord" className="mt-1 size-5 shrink-0 accent-accent-strong" />
            {r.accord}
          </label>
          {erreur && (
            <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[0.9375rem] font-medium text-destructive">
              {erreur}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" size="lg" disabled={enCours}>
              {enCours && <LoaderCircleIcon aria-hidden="true" className="animate-spin" />}
              {enCours ? r.enCours : r.enregistrer}
            </Button>
            {realisations.length > 0 && (
              <Button type="button" size="lg" variant="ghost" onClick={() => setOuvert(false)}>
                {t.messagerie.fermer}
              </Button>
            )}
          </div>
        </form>
      ) : (
        <Button size="lg" onClick={() => { setOuvert(true); setSucces(false) }}>
          <PlusIcon aria-hidden="true" />
          {r.ajouter}
        </Button>
      )}

      {realisations.length === 0 ? (
        <p className="text-muted-foreground">{r.aucune2}</p>
      ) : (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {realisations.map((re) => {
            const attendues: PhotoVue[] = vuesPour(re.service).map((v) => re.vues.find((x) => x.vue === v) ?? { vue: v })
            return (
              <li key={re.id} className="flex flex-col gap-3">
                <VisionneuseVues vues={attendues} alt={re.titre} />
                <div>
                  <p className="font-bold">{re.titre}</p>
                  <p className="text-[0.875rem] text-muted-foreground">
                    {t.services.noms[re.service]}
                    {re.prix !== null && <> · {fcfa(re.prix, langue)}</>}
                  </p>
                  {re.description && <p className="mt-1 text-[0.9375rem]">{re.description}</p>}
                </div>
                {presentation === re.id && (
                  <p role="status" className="animate-in rounded-xl bg-secondary px-3.5 py-2.5 text-[0.875rem] text-secondary-foreground duration-300 fade-in-0">
                    {r.presenterTexte}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => setPresentation(presentation === re.id ? null : re.id)}>
                    <SparklesIcon aria-hidden="true" />
                    {r.presenter}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={enCours}
                    onClick={() =>
                      demarrer(async () => {
                        await supprimerRealisation(re.id)
                        router.refresh()
                      })
                    }
                  >
                    <Trash2Icon aria-hidden="true" />
                    {r.supprimer}
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
