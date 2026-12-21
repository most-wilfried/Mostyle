import { Suspense, type ReactNode } from "react"

import { NavAdmin } from "@/components/admin/nav-admin"
import { Chargement } from "@/components/espace/blocs"
import { getLangue } from "@/i18n/serveur"
import { redirect } from "next/navigation"

import { lien } from "@/i18n/config"
import { CHEMIN_ESPACE, utilisateurCourant } from "@/lib/session"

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
  const langue = await getLangue()
  const u = await utilisateurCourant()
  // Rôle vérifié ici ; le code à deux facteurs et la session sont vérifiés par chaque page (exigerUtilisateur).
  if (!u) redirect(lien(langue, "/connexion?suite=%2Fadmin"))
  if (u.espace !== "admin") redirect(lien(langue, CHEMIN_ESPACE[u.espace]))
  return (
    <>
      {u.deuxFacteurs && <NavAdmin />}
      {children}
    </>
  )
}
