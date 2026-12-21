import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { BadgeCheckIcon, CircleAlertIcon } from "lucide-react"

import { Chargement } from "@/components/espace/blocs"
import type { Service } from "@/data/services"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { prisma } from "@/lib/prisma"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).verification.publique.titreMeta, robots: { index: false } }
}

type Props = { params: Promise<{ numero: string }> }

/** Page ouverte par le code QR de l'attestation : dit si elle est valable, sans montrer de données privées. */
export default function PageAttestation({ params }: Props) {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-10 sm:px-6">
      <Suspense fallback={<Chargement />}>
        <Contenu params={params} />
      </Suspense>
    </div>
  )
}

async function Contenu({ params }: Props) {
  const { numero: brut } = await params
  const numero = decodeURIComponent(brut).toUpperCase().slice(0, 40)
  const langue = await getLangue()
  const t = await getDictionnaire()
  const p = t.verification.publique
  const d = /^MOS-\d{4}-[A-Z0-9]{6}$/.test(numero)
    ? await prisma.dossierVerification.findUnique({
        where: { attestationNumero: numero },
        select: { statut: true, attestationLe: true, professionnel: { select: { statut: true, nomSalon: true, services: true, ville: true, user: { select: { id: true, prenom: true, nom: true } } } } },
      })
    : null

  if (!d || d.statut !== "valide" || !d.attestationLe) {
    return (
      <section className="rounded-2xl border border-border bg-card p-6">
        <CircleAlertIcon aria-hidden="true" className="size-8 text-destructive" />
        <h1 className="mt-3 text-2xl font-bold">{p.inconnue}</h1>
        <p className="mt-2 text-muted-foreground">{p.inconnueTexte}</p>
      </section>
    )
  }

  const pro = d.professionnel
  const nom = `${pro.user.prenom} ${pro.user.nom}${pro.nomSalon ? ` (${pro.nomSalon})` : ""}`
  const date = new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Douala" }).format(d.attestationLe)
  const actif = pro.statut === "actif"

  return (
    <section className="rounded-2xl border border-border bg-card p-6">
      {actif ? <BadgeCheckIcon aria-hidden="true" className="size-8 text-mint-strong" /> : <CircleAlertIcon aria-hidden="true" className="size-8 text-destructive" />}
      <h1 className="mt-3 text-2xl font-bold">{actif ? p.valide : p.inconnue}</h1>
      {actif ? (
        <>
          <p className="mt-2">{p.texte.replace("{nom}", nom).replace("{date}", date)}</p>
          <p className="mt-3 text-[0.9375rem] text-muted-foreground">{p.prestations.replace("{liste}", pro.services.map((s) => t.services.noms[s as Service] ?? s).join(", "))}</p>
        </>
      ) : (
        <p className="mt-2 text-muted-foreground">{p.retiree}</p>
      )}
      <p className="mt-3 inline-block rounded-full bg-sky px-3 py-1 text-[0.875rem] font-semibold">{p.numero.replace("{numero}", numero)}</p>
      <p className="mt-4 border-t border-border pt-4 text-[0.875rem] text-muted-foreground">{p.note}</p>
      {actif && (
        <Link href={lien(langue, `/pro/${pro.user.id}`)} className="mt-2 inline-flex min-h-11 items-center font-semibold text-accent-strong hover:underline">
          {p.voirProfil}
        </Link>
      )}
    </section>
  )
}
