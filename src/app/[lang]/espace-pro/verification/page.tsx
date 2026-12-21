import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { Chargement } from "@/components/espace/blocs"
import { EnTetePage } from "@/components/site/en-tete-page"
import { DossierPro } from "@/components/verification/dossier-pro"
import { lien } from "@/i18n/config"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"
import { dossierDe, purgerPiecesExpirees } from "@/lib/verification"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).verification.titreMeta, robots: { index: false } }
}

export default function PageVerification() {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu />
    </Suspense>
  )
}

async function Contenu() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const v = t.verification
  const u = await exigerUtilisateur(langue, "/espace-pro/verification", ["pro"])
  await purgerPiecesExpirees()
  const dossier = await dossierDe(u.professionnel!.id)
  const messages = await prisma.messageDossier.findMany({ where: { dossierId: dossier.id }, orderBy: { creeLe: "asc" }, take: 200 })
  return (
    <>
      <EnTetePage titre={v.titre} intro={v.intro}>
        <Link href={lien(langue, "/espace-pro")} className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-[0.9375rem] font-semibold text-accent-strong hover:underline">
          <ArrowLeftIcon aria-hidden="true" className="size-4" />
          {v.retour}
        </Link>
      </EnTetePage>
      <DossierPro
        dossier={{
          id: dossier.id,
          statut: dossier.statut as "brouillon",
          typePiece: dossier.typePiece,
          pieces: dossier.pieces,
          version: dossier.majLe.getTime(),
          motifRefus: dossier.motifRefus,
          attestationNumero: dossier.attestationNumero,
        }}
        messages={messages.map((m) => ({ id: m.id, equipe: m.equipe, type: m.type, texte: m.texte, creeLe: m.creeLe.toISOString() }))}
      />
    </>
  )
}
