import type { Metadata } from "next"
import { Suspense } from "react"

import { Chargement } from "@/components/espace/blocs"
import { EditeurProfil, type TarifEdition } from "@/components/profil-pro/editeur-profil"
import { absencesAVenir } from "@/lib/disponibilites"
import { EnTetePage } from "@/components/site/en-tete-page"
import { estService, type Deplacement } from "@/data/services"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"
import type { Clientele } from "@/lib/validation"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).profilPro.titre, robots: { index: false } }
}

export default async function PageProfilPro() {
  const t = await getDictionnaire()
  return (
    <>
      <EnTetePage titre={t.profilPro.titre} intro={t.profilPro.intro} />
      <Suspense fallback={<Chargement />}>
        <Contenu />
      </Suspense>
    </>
  )
}

async function Contenu() {
  const langue = await getLangue()
  const u = await exigerUtilisateur(langue, "/espace-pro/profil", ["pro"])
  const pro = u.professionnel!
  const [tarifs, horaires] = await Promise.all([
    prisma.tarif.findMany({ where: { professionnelId: pro.id }, orderBy: [{ service: "asc" }, { prixMin: "asc" }] }),
    prisma.horaire.findMany({ where: { professionnelId: pro.id } }),
  ])
  return (
    <EditeurProfil
      absences={await absencesAVenir(pro.id)}
      nom={pro.nomSalon ?? `${u.prenom} ${u.nom}`}
      profil={{
        nomSalon: pro.nomSalon,
        presentation: pro.presentation,
        photo: pro.photo,
        services: pro.services.filter(estService),
        specialites: pro.specialites,
        deplacement: pro.deplacement as Deplacement,
        clientele: pro.clientele as Clientele,
        ville: pro.ville,
        quartier: pro.quartier,
        fraisDeplacement: pro.fraisDeplacement,
        rayonKm: pro.rayonKm,
        positionPrecise: pro.positionPrecise,
      }}
      tarifs={tarifs
        .filter((x) => estService(x.service))
        .map((x): TarifEdition => ({ ...x, service: x.service as TarifEdition["service"], type: x.type === "discutable" ? "discutable" : "fixe" }))}
      horaires={[0, 1, 2, 3, 4, 5, 6].map((jour) => {
        const h = horaires.find((x) => x.jour === jour)
        return h ? { jour, ouvert: true, debut: h.debut, fin: h.fin } : { jour, ouvert: false, debut: "09:00", fin: "18:00" }
      })}
    />
  )
}
