import type { Metadata } from "next"
import { Suspense } from "react"

import { Bloc, Chargement } from "@/components/espace/blocs"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { prisma } from "@/lib/prisma"
import { exigerUtilisateur } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).tableauDeBord.menu.notifications, robots: { index: false } }
}

export default function AdminNotifications() {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu />
    </Suspense>
  )
}

async function Contenu() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const e = t.espace
  await exigerUtilisateur(langue, "/admin/notifications", ["admin"])
  const notifications = await prisma.notification.findMany({ orderBy: { creeLe: "desc" }, take: 100, include: { user: { select: { prenom: true, nom: true } } } })
  const heure = (d: Date) => new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", { timeZone: "Africa/Douala", dateStyle: "short", timeStyle: "short" }).format(d)
  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold">{t.tableauDeBord.menu.notifications}</h1>
      <Bloc titre={e.notifications}>
        <p className="-mt-2 mb-1 text-[0.875rem] text-muted-foreground">{e.notificationsTexte}</p>
        <p className="mb-3 text-[0.875rem]">
          {e.numeroEnvoi} : <span className="font-semibold">{process.env.MOSTYLE_NUMERO_ENVOI ?? process.env.MOSTYLE_WHATSAPP_NUMERO ?? e.nonConfigure}</span>
        </p>
        {notifications.length ? (
          <ul className="divide-y divide-border">
            {notifications.map((n) => (
              <li key={n.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[0.875rem]">
                <span className="min-w-0">
                  <span className="font-semibold">{e.canaux[n.canal as keyof typeof e.canaux] ?? n.canal}</span> · {n.modele} · {n.user ? `${n.user.prenom} ${n.user.nom}` : "—"}{" "}
                  <span className="text-muted-foreground">({n.destination})</span>
                  {n.erreur && <span className="block text-[0.8125rem] text-destructive">{n.erreur}</span>}
                </span>
                <span className="flex items-center gap-2 text-[0.8125rem] text-muted-foreground">
                  <span className={n.statut === "envoye" ? "rounded-full bg-mint px-2 py-0.5 font-semibold text-foreground" : n.statut === "echec" ? "rounded-full bg-rose-soft px-2 py-0.5 font-semibold text-foreground" : "rounded-full bg-muted px-2 py-0.5 font-semibold text-foreground"}>
                    {e.statutsNotification[n.statut as keyof typeof e.statutsNotification] ?? n.statut}
                  </span>
                  {heure(n.creeLe)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">{e.aucuneNotification}</p>
        )}
      </Bloc>
    </div>
  )
}
