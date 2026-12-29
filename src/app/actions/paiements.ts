"use server"

import { redirect } from "next/navigation"

import { offreMiseEnAvant, rechargeEssais } from "@/data/offres"
import { estLangue, lien, type Langue } from "@/i18n/config"
import { dictionnaire } from "@/i18n/serveur"
import { demarrerPaiement, terminerSimulation } from "@/lib/paiements"
import { utilisateurCourant } from "@/lib/session"
import { urlPublique } from "@/lib/url"

/*
 * Paiements. Chaque action relit la session : on ne paie jamais pour un compte désigné
 * par le navigateur.
 */

const langueDe = (v: unknown): Langue => (typeof v === "string" && estLangue(v) ? v : "fr")

/** Mise en avant : crée le paiement puis envoie vers la page de paiement (Fapshi, ou simulée). */
export async function acheterMiseEnAvant(d: FormData) {
  const langue = langueDe(d.get("langue"))
  const u = await utilisateurCourant()
  if (!u) redirect(lien(langue, "/connexion?suite=/espace-pro/mise-en-avant"))
  const offre = offreMiseEnAvant(String(d.get("offre") ?? ""))
  if (!u.professionnel || u.professionnel.statut !== "actif" || !offre) redirect(lien(langue, "/espace-pro/mise-en-avant"))
  let adresse: string
  try {
    const message = dictionnaire(langue).paiements.motif.replace("{jours}", String(offre.jours))
    adresse = await demarrerPaiement(u, "mise_en_avant", offre.id, (id) => `${urlPublique()}${lien(langue, `/paiement/${id}`)}`, message)
  } catch (e) {
    console.error("Paiement impossible à démarrer :", e instanceof Error ? e.message : e)
    redirect(lien(langue, "/espace-pro/mise-en-avant?erreur=1"))
  }
  // Page simulée : adresse interne ; Fapshi : adresse complète de sa page de paiement.
  redirect(adresse.startsWith("/") ? lien(langue, adresse) : adresse)
}

/** Recharge de crédits d'essai : ouverte à tout compte connecté (client ou pro). */
export async function rechargerCredits(d: FormData) {
  const langue = langueDe(d.get("langue"))
  const u = await utilisateurCourant()
  if (!u) redirect(lien(langue, "/connexion?suite=/credits"))
  const recharge = rechargeEssais(String(d.get("offre") ?? ""))
  if (!recharge) redirect(lien(langue, "/credits"))
  let adresse: string
  try {
    adresse = await demarrerPaiement(u, "recharge_essais", recharge.id, (id) => `${urlPublique()}${lien(langue, `/paiement/${id}`)}`, dictionnaire(langue).credits.motif)
  } catch (e) {
    console.error("Paiement impossible à démarrer :", e instanceof Error ? e.message : e)
    redirect(lien(langue, "/credits?erreur=1"))
  }
  redirect(adresse.startsWith("/") ? lien(langue, adresse) : adresse)
}

/** Page de paiement simulé : la personne choisit le résultat, pour tester sans argent. */
export async function simulerPaiement(d: FormData) {
  const langue = langueDe(d.get("langue"))
  const id = String(d.get("id") ?? "")
  const u = await utilisateurCourant()
  if (!u) redirect(lien(langue, "/connexion"))
  const moyen = d.get("moyen") === "orange money" ? "orange money" : "mobile money"
  await terminerSimulation(id, u.id, d.get("resultat") === "reussi", moyen)
  redirect(lien(langue, `/paiement/${id}`))
}
