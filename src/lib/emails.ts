import "server-only"

import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"

import nodemailer, { type Transporter } from "nodemailer"

import type { Langue } from "@/i18n/config"
import { dictionnaire } from "@/i18n/serveur"

/*
 * E-mails de Mostyle, envoyés par SMTP (Brevo).
 *
 * Un e-mail ne peut pas lire les variables du thème : les couleurs sont recopiées ici
 * depuis src/app/globals.css (mode clair). Mise en page en tableaux et styles en ligne,
 * seule façon d'être lu pareil par Gmail, Outlook et les applications mobiles.
 *
 * Envoi à tout le monde seulement avec MOSTYLE_EMAILS_REELS=1 (à mettre sur le serveur public).
 * Sinon, un e-mail ne part vraiment qu'aux adresses de EMAILS_TEST_AUTORISES (séparées par
 * des virgules) : les comptes de démonstration ont des adresses qui peuvent appartenir à de
 * vraies personnes. Chaque e-mail est alors aussi enregistré en aperçu dans
 * stockage/apercu-emails/ (fichier HTML à ouvrir dans le navigateur).
 */

const COULEURS = {
  fond: "#FAFCFE",
  carte: "#FFFFFF",
  texte: "#2F4258",
  doux: "#536477",
  bouton: "#B4D4EC",
  lien: "#3B6195",
  ciel: "#E1F0F9",
  bordure: "#DDE6EF",
}

const echapper = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

export type ContenuEmail = {
  langue: Langue
  prenom?: string | null
  titre: string
  paragraphes: string[]
  code?: string
  bouton?: { texte: string; lien: string }
  notes?: string[]
  raison: "compte" | "notification"
  lienReglages?: string
}

/** Construit la version HTML et la version texte d'un e-mail. */
export function composerEmail(c: ContenuEmail) {
  const e = dictionnaire(c.langue).emails
  const salut = c.prenom ? e.bonjour.replace("{prenom}", c.prenom) : null
  const raison = c.raison === "compte" ? e.raisonCompte : e.raisonNotification
  const p = (t: string, style = "") => `<p style="margin:0 0 16px;font-size:16px;line-height:1.55;color:${COULEURS.texte};${style}">${echapper(t)}</p>`

  const html = `<!DOCTYPE html>
<html lang="${c.langue}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${echapper(c.titre)}</title>
</head>
<body style="margin:0;padding:0;background:${COULEURS.fond};font-family:'Plus Jakarta Sans',Segoe UI,Helvetica,Arial,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COULEURS.fond};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${COULEURS.carte};border:1px solid ${COULEURS.bordure};border-radius:14px;">
<tr><td style="padding:20px 28px;background:${COULEURS.ciel};border-radius:14px 14px 0 0;">
<span style="font-size:26px;font-weight:700;color:${COULEURS.lien};letter-spacing:-0.5px;">Mostyle</span>
</td></tr>
<tr><td style="padding:28px;">
<h1 style="margin:0 0 18px;font-size:22px;line-height:1.3;color:${COULEURS.texte};">${echapper(c.titre)}</h1>
${salut ? p(salut) : ""}
${c.paragraphes.map((t) => p(t)).join("\n")}
${
  c.code
    ? `<p style="margin:8px 0 20px;"><span style="display:inline-block;padding:12px 20px;background:${COULEURS.ciel};border-radius:10px;font-size:30px;font-weight:700;letter-spacing:8px;color:${COULEURS.texte};font-family:Menlo,Consolas,monospace;">${echapper(c.code)}</span></p>`
    : ""
}
${
  c.bouton
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 20px;"><tr><td style="background:${COULEURS.bouton};border-radius:10px;">
<a href="${echapper(c.bouton.lien)}" style="display:inline-block;padding:13px 22px;font-size:16px;font-weight:700;color:${COULEURS.texte};text-decoration:none;">${echapper(c.bouton.texte)}</a>
</td></tr></table>
<p style="margin:0 0 16px;font-size:13px;line-height:1.5;color:${COULEURS.doux};">${echapper(e.lienSecours)}<br><a href="${echapper(c.bouton.lien)}" style="color:${COULEURS.lien};word-break:break-all;">${echapper(c.bouton.lien)}</a></p>`
    : ""
}
${(c.notes ?? []).map((t) => `<p style="margin:0 0 12px;font-size:14px;line-height:1.5;color:${COULEURS.doux};">${echapper(t)}</p>`).join("\n")}
<p style="margin:20px 0 0;font-size:16px;color:${COULEURS.texte};">${echapper(e.equipe)}</p>
</td></tr>
<tr><td style="padding:18px 28px;border-top:1px solid ${COULEURS.bordure};">
<p style="margin:0 0 6px;font-size:13px;line-height:1.5;color:${COULEURS.doux};">${echapper(raison)} ${echapper(e.automatique)}</p>
${c.lienReglages ? `<p style="margin:0;font-size:13px;"><a href="${echapper(c.lienReglages)}" style="color:${COULEURS.lien};">${echapper(e.gerer)}</a></p>` : ""}
<p style="margin:6px 0 0;font-size:13px;color:${COULEURS.doux};">Mostyle · ${echapper(e.slogan)}</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`

  const texte = [
    c.titre,
    "",
    ...(salut ? [salut, ""] : []),
    ...c.paragraphes.flatMap((t) => [t, ""]),
    ...(c.code ? [c.code, ""] : []),
    ...(c.bouton ? [`${c.bouton.texte} : ${c.bouton.lien}`, ""] : []),
    ...(c.notes ?? []).flatMap((t) => [t, ""]),
    e.equipe,
    "",
    "—",
    `${raison} ${e.automatique}`,
    ...(c.lienReglages ? [`${e.gerer} : ${c.lienReglages}`] : []),
  ].join("\n")

  return { html, texte }
}

/* ------------------------------------------------------------------- Envoi */

let transport: Transporter | null = null
function transporteur() {
  if (!process.env.SMTP_HOTE || !process.env.SMTP_UTILISATEUR || !process.env.SMTP_MOT_DE_PASSE) return null
  transport ??= nodemailer.createTransport({
    host: process.env.SMTP_HOTE,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT ?? 587) === 465,
    auth: { user: process.env.SMTP_UTILISATEUR, pass: process.env.SMTP_MOT_DE_PASSE },
  })
  return transport
}

const modeReel = () => process.env.MOSTYLE_EMAILS_REELS === "1"

/** Sans MOSTYLE_EMAILS_REELS=1, seules les adresses de test listées reçoivent un vrai e-mail. */
function envoiAutorise(adresse: string) {
  if (modeReel()) return true
  const liste = (process.env.EMAILS_TEST_AUTORISES ?? "")
    .split(",")
    .map((a) => a.trim().toLowerCase())
    .filter(Boolean)
  return liste.includes(adresse.toLowerCase())
}

async function apercu(a: string, sujet: string, html: string, type: string) {
  if (modeReel()) return
  const dossier = path.join(process.cwd(), "stockage", "apercu-emails")
  await mkdir(dossier, { recursive: true })
  const horodatage = new Date().toISOString().replace(/[:.]/g, "-")
  const entete = `<!-- À : ${echapper(a)} | Sujet : ${echapper(sujet)} -->\n`
  await writeFile(path.join(dossier, `${horodatage}-${type}.html`), entete + html)
}

export type ResultatEmail = { statut: "envoye" | "simule" | "echec"; reference?: string; erreur?: string }

/** Envoie un e-mail (ou l'enregistre seulement en aperçu). Ne lance jamais d'erreur. */
export async function envoyerEmail(a: string, sujet: string, contenu: { html: string; texte: string }, type: string): Promise<ResultatEmail> {
  await apercu(a, sujet, contenu.html, type).catch(() => {})
  const t = transporteur()
  if (!t || !envoiAutorise(a)) return { statut: "simule" }
  try {
    const info = await t.sendMail({
      from: process.env.SMTP_EXPEDITEUR ?? `Mostyle <${process.env.SMTP_UTILISATEUR}>`,
      to: a,
      subject: sujet,
      text: contenu.texte,
      html: contenu.html,
    })
    return { statut: "envoye", reference: info.messageId }
  } catch (e) {
    return { statut: "echec", erreur: String(e).slice(0, 300) }
  }
}
