import { Suspense, type ReactNode } from "react"

import { NavAdmin } from "@/components/admin/nav-admin"
import { Chargement } from "@/components/espace/blocs"
import { getLangue } from "@/i18n/serveur"
import { exigerUtilisateur } from "@/lib/session"

/*
 * Cadre commun de l'administration. Rien n'est affiché, pas même le menu, avant d'avoir vérifié
 * côté serveur que la personne connectée est administratrice. Chaque page et chaque action refont la vérification.
 */
export default function CadreAdmin({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<Chargement />}>
      <Garde>{children}</Garde>
    </Suspense>
  )
}

async function Garde({ children }: { children: ReactNode }) {
  await exigerUtilisateur(await getLangue(), "/admin", ["admin"])
  return (
    <>
      <NavAdmin />
      {children}
    </>
  )
}
