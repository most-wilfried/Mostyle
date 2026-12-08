import type { Metadata } from "next"
import { Suspense } from "react"

import { Bloc, Chargement, ListeConversations } from "@/components/espace/blocs"
import { EnTetePage } from "@/components/site/en-tete-page"
import { getDictionnaire, getLangue } from "@/i18n/serveur"
import { conversationsDe } from "@/lib/messagerie"
import { exigerUtilisateur } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).messagerie.titre, robots: { index: false } }
}

export default async function PageMessages() {
  const t = await getDictionnaire()
  return (
    <>
      <EnTetePage titre={t.messagerie.titre} intro={t.messagerie.intro} />
      <Suspense fallback={<Chargement />}>
        <Contenu />
      </Suspense>
    </>
  )
}

async function Contenu() {
  const langue = await getLangue()
  const t = await getDictionnaire()
  const u = await exigerUtilisateur(langue, "/messages")
  const convs = await conversationsDe(u.id)
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <Bloc titre={t.espace.messages}>
        <ListeConversations convs={convs} langue={langue} t={t} moiId={u.id} />
      </Bloc>
      <p className="mt-4 text-[0.8125rem] text-muted-foreground">{t.messagerie.conservation}</p>
    </div>
  )
}
