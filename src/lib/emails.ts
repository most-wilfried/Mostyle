import "server-only"

import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"

import nodemailer, { type Transporter } from "nodemailer"
import sharp from "sharp"

import { lien, type Langue } from "@/i18n/config"
import { dictionnaire } from "@/i18n/serveur"
import { urlPublique } from "@/lib/url"

/*
 * E-mails de Mostyle, envoyés par SMTP (Brevo).
 *
 * Un e-mail ne peut pas lire les variables du thème : les couleurs sont recopiées ici
 * depuis src/app/globals.css (mode clair). Mise en page en tableaux et styles en ligne,
 * seule façon d'être lu pareil par Gmail, Outlook et les applications mobiles.
 *
 * Le logo est joint à l'e-mail (image « cid ») : il s'affiche même sans adresse publique,
 * et sans que la messagerie ait à le télécharger.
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
  rose: "#FBE6EC",
  menthe: "#D9EFE5",
  bordure: "#DDE6EF",
}

const CID_LOGO = "logo@mostyle"
const POLICE = "'Plus Jakarta Sans',Segoe UI,Helvetica,Arial,sans-serif"

const echapper = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

/** Logo de l'en-tête : le « M » et le nom côte à côte, en double résolution (affiché 176 × 48). */
let logo: Promise<Buffer> | null = null
function logoEmail() {
  logo ??= (async () => {
    const dossier = path.join(process.cwd(), "src", "assets", "brand")
    const marque = await sharp(path.join(dossier, "logo-mark.png")).resize({ height: 96 }).png().toBuffer()
    const texte = await sharp(path.join(dossier, "logo-texte.png")).resize({ height: 56 }).png().toBuffer()
    const [m, t] = await Promise.all([sharp(marque).metadata(), sharp(texte).metadata()])
    const largeur = (m.width ?? 107) + 14 + (t.width ?? 243)
    return sharp({ create: { width: largeur, height: 96, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([
        { input: marque, left: 0, top: 0 },
        { input: texte, left: (m.width ?? 107) + 14, top: 22 },
      ])
      .png({ compressionLevel: 9 })
      .toBuffer()
  })()
  return logo
}

export type ContenuEmail = {
  langue: Langue
  prenom?: string | null
  titre: string
  /** Texte d'aperçu, montré par la messagerie à côté du sujet. */
  apercu: string
  paragraphes: string[]
  code?: string
  /** Petit tableau : prestation, date, prix… */
  details?: { libelle: string; valeur: string }[]
  bouton?: { texte: string; lien: string }
  /** Encadré de sécurité (codes). */
  securite?: string
  notes?: string[]
  raison: "compte" | "notification"
}

/** Construit la version HTML et la version texte d'un e-mail. */
export function composerEmail(c: ContenuEmail) {
  const e = dictionnaire(c.langue).emails
  const base = urlPublique()
  const url = (chemin: string) => `${base}${lien(c.langue, chemin)}`
  const salut = c.prenom ? e.bonjour.replace("{prenom}", c.prenom) : null
  const raison = c.raison === "compte" ? e.raisonCompte : e.raisonNotification
  const annee = new Date().getFullYear()
  const liens = [
    { texte: e.liens.aide, href: url("/contact") },
    { texte: e.liens.confidentialite, href: url("/confidentialite") },
    { texte: e.liens.conditions, href: url("/conditions") },
  ]
  const reglages = c.raison === "notification" ? url("/compte#emails") : null
  const p = (t: string) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:${COULEURS.texte};">${echapper(t)}</p>`

  const html = `<!DOCTYPE html>
<html lang="${c.langue}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${echapper(c.titre)}</title>
</head>
<body style="margin:0;padding:0;background:${COULEURS.fond};font-family:${POLICE};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${COULEURS.fond};">${echapper(c.apercu)}${"&#8199;&#65279;&#847; ".repeat(40)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COULEURS.fond};">
<tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;">
<tr><td style="padding:0 4px 18px;">
<a href="${echapper(url("/"))}" style="text-decoration:none;"><img src="cid:${CID_LOGO}" width="176" height="48" alt="Mostyle" style="display:block;border:0;width:176px;height:48px;font-size:24px;font-weight:700;color:${COULEURS.lien};"></a>
</td></tr>
<tr><td style="background:${COULEURS.carte};border:1px solid ${COULEURS.bordure};border-radius:16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td style="height:6px;background:${COULEURS.ciel};border-radius:16px 16px 0 0;font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td style="padding:30px 32px 10px;">
<h1 style="margin:0 0 20px;font-size:24px;line-height:1.3;font-weight:700;color:${COULEURS.texte};">${echapper(c.titre)}</h1>
${salut ? p(salut) : ""}
${c.paragraphes.map(p).join("\n")}
${
  c.code
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 22px;"><tr><td style="padding:14px 26px;background:${COULEURS.ciel};border-radius:12px;">
<span style="font-size:32px;font-weight:700;letter-spacing:10px;color:${COULEURS.texte};font-family:Menlo,Consolas,monospace;">${echapper(c.code)}</span>
</td></tr></table>`
    : ""
}
${
  c.details?.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 22px;border:1px solid ${COULEURS.bordure};border-radius:12px;">
${c.details
  .map(
    (d, i) => `<tr><td style="padding:12px 16px;${i ? `border-top:1px solid ${COULEURS.bordure};` : ""}font-size:14px;color:${COULEURS.doux};width:38%;">${echapper(d.libelle)}</td>
<td style="padding:12px 16px;${i ? `border-top:1px solid ${COULEURS.bordure};` : ""}font-size:15px;font-weight:700;color:${COULEURS.texte};">${echapper(d.valeur)}</td></tr>`,
  )
  .join("\n")}
</table>`
    : ""
}
${
  c.bouton
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 22px;"><tr><td style="background:${COULEURS.bouton};border-radius:10px;">
<a href="${echapper(c.bouton.lien)}" style="display:inline-block;padding:14px 26px;font-size:16px;font-weight:700;color:${COULEURS.texte};text-decoration:none;border-radius:10px;">${echapper(c.bouton.texte)}</a>
</td></tr></table>`
    : ""
}
${
  c.securite
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;"><tr><td style="padding:14px 16px;background:${COULEURS.rose};border-radius:12px;font-size:14px;line-height:1.55;color:${COULEURS.texte};">
<strong>${echapper(e.securiteTitre)}</strong><br>${echapper(c.securite)}
</td></tr></table>`
    : ""
}
${(c.notes ?? []).map((t) => `<p style="margin:0 0 12px;font-size:14px;line-height:1.55;color:${COULEURS.doux};">${echapper(t)}</p>`).join("\n")}
<p style="margin:22px 0 4px;font-size:16px;line-height:1.5;color:${COULEURS.texte};">${echapper(e.signature)}</p>
<p style="margin:0 0 22px;font-size:16px;font-weight:700;color:${COULEURS.texte};">${echapper(e.equipe)}</p>
${
  c.bouton
    ? `<p style="margin:0 0 22px;padding-top:16px;border-top:1px solid ${COULEURS.bordure};font-size:13px;line-height:1.5;color:${COULEURS.doux};">${echapper(e.lienSecours)}<br><a href="${echapper(c.bouton.lien)}" style="color:${COULEURS.lien};word-break:break-all;">${echapper(c.bouton.lien)}</a></p>`
    : ""
}
</td></tr>
</table>
</td></tr>
<tr><td style="padding:22px 8px 0;text-align:center;">
<p style="margin:0 0 10px;font-size:13px;line-height:1.6;">${liens.map((l) => `<a href="${echapper(l.href)}" style="color:${COULEURS.lien};text-decoration:underline;">${echapper(l.texte)}</a>`).join(`<span style="color:${COULEURS.doux};"> &nbsp;·&nbsp; </span>`)}</p>
<p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:${COULEURS.doux};">${echapper(e.confidentialite)}</p>
<p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:${COULEURS.doux};">${echapper(raison)} ${echapper(e.automatique)}</p>
${reglages ? `<p style="margin:0 0 8px;font-size:13px;line-height:1.6;"><a href="${echapper(reglages)}" style="color:${COULEURS.lien};">${echapper(e.gerer)}</a></p>` : ""}
<p style="margin:12px 0 0;font-size:13px;line-height:1.6;color:${COULEURS.doux};">© ${annee} Mostyle · ${echapper(e.slogan)}</p>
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
    ...(c.details?.length ? [...c.details.map((d) => `${d.libelle} : ${d.valeur}`), ""] : []),
    ...(c.bouton ? [`${c.bouton.texte} : ${c.bouton.lien}`, ""] : []),
    ...(c.securite ? [`${e.securiteTitre} ${c.securite}`, ""] : []),
    ...(c.notes ?? []).flatMap((t) => [t, ""]),
    e.signature,
    e.equipe,
    "",
    "—",
    e.confidentialite,
    `${raison} ${e.automatique}`,
    ...(reglages ? [`${e.gerer} : ${reglages}`] : []),
    ...liens.map((l) => `${l.texte} : ${l.href}`),
    `© ${annee} Mostyle`,
  ].join("\n")

  return { html, texte, desabonnement: reglages }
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

/** Aperçu local : le logo joint est remplacé par l'image elle-même, pour s'afficher dans le navigateur. */
async function apercu(a: string, sujet: string, html: string, type: string) {
  if (modeReel()) return
  const dossier = path.join(process.cwd(), "stockage", "apercu-emails")
  await mkdir(dossier, { recursive: true })
  const horodatage = new Date().toISOString().replace(/[:.]/g, "-")
  const entete = `<!-- À : ${echapper(a)} | Sujet : ${echapper(sujet)} -->\n`
  const image = `data:image/png;base64,${(await logoEmail()).toString("base64")}`
  await writeFile(path.join(dossier, `${horodatage}-${type}.html`), entete + html.replace(`cid:${CID_LOGO}`, image))
}

export type ResultatEmail = { statut: "envoye" | "simule" | "echec"; reference?: string; erreur?: string }

/** Envoie un e-mail (ou l'enregistre seulement en aperçu). Ne lance jamais d'erreur. */
export async function envoyerEmail(a: string, sujet: string, contenu: { html: string; texte: string; desabonnement?: string | null }, type: string): Promise<ResultatEmail> {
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
      attachments: [{ filename: "mostyle.png", content: await logoEmail(), cid: CID_LOGO, contentDisposition: "inline" }],
      ...(contenu.desabonnement ? { list: { unsubscribe: { url: contenu.desabonnement, comment: "Mostyle" } } } : {}),
    })
    return { statut: "envoye", reference: info.messageId }
  } catch (e) {
    return { statut: "echec", erreur: String(e).slice(0, 300) }
  }
}
