import "server-only"

/*
 * Canal téléphone des notifications : SMS (téléphone Android « passerelle » de Mostyle)
 * ou WhatsApp (API officielle de Meta). ÉTEINT par défaut : on prévient par e-mail,
 * par le navigateur et dans la messagerie interne. Activation : docs/notifications.md.
 *
 *   MOSTYLE_CANAL_TELEPHONE = aucun (défaut) | sms | whatsapp
 *
 * Règles qui ne changent pas, quel que soit le canal :
 * - seulement pour les personnes qui ont accepté (case « Alertes par SMS ou WhatsApp ») ;
 * - le message part du numéro de Mostyle et ne contient jamais le numéro ni le nom complet
 *   de l'autre personne : un texte court et un lien vers Mostyle ;
 * - aucune clé dans le code : tout est dans .env.local.
 */

export type CanalTelephone = "aucun" | "sms" | "whatsapp"

export function canalTelephone(): CanalTelephone {
  const c = process.env.MOSTYLE_CANAL_TELEPHONE
  return c === "sms" || c === "whatsapp" ? c : "aucun"
}

export type ResultatEnvoi = { statut: "envoye" | "simule" | "echec" | "ignore"; erreur?: string; reference?: string }

/* ------------------------------------------------------------------ Opérateurs */

export type Operateur = "mtn" | "orange" | "nexttel" | "camtel"

/**
 * Opérateur d'un numéro camerounais d'après ses premiers chiffres (plan de numérotation à 9 chiffres).
 * À revérifier avant l'activation : un opérateur peut recevoir de nouveaux préfixes.
 * Renvoie null pour un numéro étranger ou inconnu : dans ce cas, pas de SMS (l'e-mail suffit).
 */
export function operateurCameroun(telephone: string): Operateur | null {
  const chiffres = telephone.replace(/\D/g, "").replace(/^(00)?237/, "")
  if (!/^[26]\d{8}$/.test(chiffres)) return null
  const p3 = Number(chiffres.slice(0, 3))
  const p2 = Number(chiffres.slice(0, 2))
  if ((p3 >= 650 && p3 <= 654) || p2 === 67 || (p3 >= 680 && p3 <= 684)) return "mtn"
  if ((p3 >= 655 && p3 <= 659) || p2 === 69 || p3 === 640) return "orange"
  if (p2 === 66) return "nexttel"
  if (p2 === 62 || chiffres.startsWith("2")) return "camtel"
  return null
}

/* ------------------------------------------------------- SMS par téléphone passerelle */

/**
 * Envoi d'un SMS par l'application « SMS Gateway for Android » (open source, Apache-2.0),
 * installée sur un téléphone de Mostyle avec une SIM par opérateur.
 *   SMS_PASSERELLE_URL           adresse complète de l'envoi, par exemple
 *                                http://192.168.1.50:8080/message (mode local) ou
 *                                https://api.sms-gate.app/3rdparty/v1/messages (mode cloud)
 *   SMS_PASSERELLE_UTILISATEUR   identifiant affiché par l'application
 *   SMS_PASSERELLE_MOT_DE_PASSE  mot de passe affiché par l'application
 *   SMS_SIM_ORANGE=1  SMS_SIM_MTN=2  (emplacement de chaque SIM ; un opérateur sans SIM = pas de SMS)
 * Chaque SMS part avec la SIM du même opérateur que le destinataire : les forfaits couvrent
 * souvent seulement le même réseau.
 */
export async function envoyerSms(telephone: string, texte: string): Promise<ResultatEnvoi> {
  const operateur = operateurCameroun(telephone)
  if (!operateur) return { statut: "ignore", erreur: "Numéro hors Cameroun ou opérateur inconnu" }
  const sim = Number(process.env[`SMS_SIM_${operateur.toUpperCase()}`])
  if (!Number.isInteger(sim) || sim < 1 || sim > 3) return { statut: "ignore", erreur: `Aucune SIM ${operateur} dans le téléphone passerelle` }
  const url = process.env.SMS_PASSERELLE_URL
  const utilisateur = process.env.SMS_PASSERELLE_UTILISATEUR
  const motDePasse = process.env.SMS_PASSERELLE_MOT_DE_PASSE
  if (!url || !utilisateur || !motDePasse) return { statut: "simule" }
  const reponse = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${utilisateur}:${motDePasse}`).toString("base64")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ textMessage: { text: texte }, phoneNumbers: [telephone], simNumber: sim }),
    signal: AbortSignal.timeout(10_000),
  })
  const corps = (await reponse.json().catch(() => ({}))) as { id?: string; message?: string }
  if (!reponse.ok) return { statut: "echec", erreur: corps.message?.slice(0, 300) ?? `HTTP ${reponse.status}` }
  return { statut: "envoye", reference: corps.id }
}

/* -------------------------------------------------------------------- WhatsApp */

/**
 * Message de modèle WhatsApp (API officielle « Cloud API » de Meta), depuis le numéro de Mostyle.
 * Payant à chaque message : environ 0,004 dollar (2 à 3 FCFA) en catégorie « Utilitaire » pour
 * l'Afrique, à revérifier sur la grille de Meta. Aucune bibliothèque non officielle : elles font
 * bannir le numéro.
 *   WHATSAPP_JETON, WHATSAPP_ID_NUMERO, WHATSAPP_VERSION_API (v23.0), WHATSAPP_LANGUE (fr)
 *   WHATSAPP_MODELE_<MODELE> si le nom du modèle approuvé chez Meta diffère.
 */
export async function envoyerWhatsApp(telephone: string, modele: string, prenom: string, lien: string): Promise<ResultatEnvoi> {
  const jeton = process.env.WHATSAPP_JETON
  const idNumero = process.env.WHATSAPP_ID_NUMERO
  if (!jeton || !idNumero) return { statut: "simule" }
  const version = process.env.WHATSAPP_VERSION_API ?? "v23.0"
  const nomModele = process.env[`WHATSAPP_MODELE_${modele.toUpperCase()}`] ?? modele
  const reponse = await fetch(`https://graph.facebook.com/${version}/${encodeURIComponent(idNumero)}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: telephone.replace(/\D/g, ""),
      type: "template",
      template: {
        name: nomModele,
        language: { code: process.env.WHATSAPP_LANGUE ?? "fr" },
        components: [{ type: "body", parameters: [{ type: "text", text: prenom }, { type: "text", text: lien }] }],
      },
    }),
    signal: AbortSignal.timeout(10_000),
  })
  const corps = (await reponse.json().catch(() => ({}))) as { messages?: { id: string }[]; error?: { message?: string } }
  if (!reponse.ok) return { statut: "echec", erreur: corps.error?.message?.slice(0, 300) ?? `HTTP ${reponse.status}` }
  return { statut: "envoye", reference: corps.messages?.[0]?.id }
}
