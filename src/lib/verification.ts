import "server-only"

import { randomInt } from "node:crypto"
import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import path from "node:path"

import { PDFDocument, StandardFonts, rgb } from "pdf-lib"
import QRCode from "qrcode"

import { SERVICES, type Service } from "@/data/services"
import type { Langue } from "@/i18n/config"
import { dictionnaire } from "@/i18n/serveur"
import { urlPublique } from "@/lib/notifications"
import { prisma } from "@/lib/prisma"

/*
 * Vérification des professionnel(le)s : pièces d'identité (données personnelles, conservation courte)
 * et attestation PDF archivée, vérifiable par son numéro sur /attestation/<numéro>.
 */

export const TYPES_PIECE = ["cni", "passeport", "recepisse", "carte_sejour"] as const
export type TypePiece = (typeof TYPES_PIECE)[number]
export const PIECES = ["recto", "verso", "selfie", "diplome"] as const
export type Piece = (typeof PIECES)[number]
export const estTypePiece = (v: unknown): v is TypePiece => typeof v === "string" && (TYPES_PIECE as readonly string[]).includes(v)
export const estPiece = (v: unknown): v is Piece => typeof v === "string" && (PIECES as readonly string[]).includes(v)

/** Photos obligatoires avant l'envoi : le passeport n'a pas de verso. */
export const piecesRequises = (type: TypePiece | null): Piece[] => (type === "passeport" ? ["recto", "selfie"] : ["recto", "verso", "selfie"])

/** Les photos sont effacées 30 jours après la décision. */
export const CONSERVATION_PIECES_JOURS = 30
export const VERSION_CONSENTEMENT_PIECE = "2026-12-piece-identite"

const STOCKAGE = path.join(process.cwd(), "stockage")
export const dossierDisque = (dossierId: string) => path.join(STOCKAGE, "dossiers", dossierId)
export const fichierPiece = (dossierId: string, piece: Piece) => path.join(dossierDisque(dossierId), `${piece}.jpg`)
export const fichierAttestation = (numero: string) => path.join(STOCKAGE, "attestations", `${numero}.pdf`)

export async function ecrirePiece(dossierId: string, piece: Piece, data: Buffer) {
  await mkdir(dossierDisque(dossierId), { recursive: true })
  await writeFile(fichierPiece(dossierId, piece), data, { mode: 0o640 })
}

export async function supprimerPiece(dossierId: string, piece: Piece) {
  await rm(fichierPiece(dossierId, piece), { force: true })
}

/** Efface les photos des dossiers décidés depuis plus de 30 jours (appelé à l'ouverture des pages concernées). */
export async function purgerPiecesExpirees() {
  const expires = await prisma.dossierVerification.findMany({ where: { piecesSupprimees: false, supprimerPiecesLe: { lte: new Date() } }, select: { id: true } })
  for (const d of expires) {
    await rm(dossierDisque(d.id), { recursive: true, force: true })
    await prisma.dossierVerification.update({ where: { id: d.id }, data: { piecesSupprimees: true, pieces: [] } })
  }
}

/** Le dossier du ou de la pro, créé au premier passage. */
export async function dossierDe(professionnelId: string) {
  return prisma.dossierVerification.upsert({ where: { professionnelId }, create: { professionnelId }, update: {} })
}

/** Numéro d'attestation lisible et difficile à deviner : MOS-2026-K7Q2XM. */
export function nouveauNumero(annee: number) {
  const lettres = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  return `MOS-${annee}-${Array.from({ length: 6 }, () => lettres[randomInt(lettres.length)]).join("")}`
}

/*
 * Couleurs de l'attestation : reprises du thème clair (src/app/globals.css), le PDF ne lit pas le CSS.
 * Texte #2F4258, secondaire #536477, lien #3B6195, bleu pastel #E1F0F9, bordure #DDE6EF.
 */
const hex = (h: string) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255)
const ENCRE = hex("#2F4258")
const ENCRE_DOUCE = hex("#536477")
const ACCENT = hex("#3B6195")
const CIEL = hex("#E1F0F9")
const BORDURE = hex("#DDE6EF")

type InfosAttestation = {
  numero: string
  prenom: string
  nom: string
  nomSalon: string | null
  services: string[]
  ville: string
  date: Date
  decideur: string
  langue: Langue
}

/** Coupe un texte en lignes qui tiennent dans la largeur donnée. */
function lignes(texte: string, police: { widthOfTextAtSize: (t: string, s: number) => number }, taille: number, largeur: number) {
  const mots = texte.split(" ")
  const res: string[] = []
  let ligne = ""
  for (const mot of mots) {
    const essai = ligne ? `${ligne} ${mot}` : mot
    if (police.widthOfTextAtSize(essai, taille) > largeur && ligne) {
      res.push(ligne)
      ligne = mot
    } else ligne = essai
  }
  if (ligne) res.push(ligne)
  return res
}

/** Crée l'attestation PDF (A4), l'archive dans stockage/attestations/ et renvoie son contenu. */
export async function genererAttestation(i: InfosAttestation) {
  const t = dictionnaire(i.langue)
  const a = t.attestationPdf
  const pdf = await PDFDocument.create()
  pdf.setTitle(a.titreDoc.replace("{numero}", i.numero))
  pdf.setAuthor("Mostyle")
  pdf.setSubject(a.sujet)
  pdf.setCreationDate(i.date)
  const page = pdf.addPage([595.28, 841.89])
  const { width, height } = page.getSize()
  const marge = 56
  const largeur = width - 2 * marge
  const normal = await pdf.embedFont(StandardFonts.Helvetica)
  const gras = await pdf.embedFont(StandardFonts.HelveticaBold)
  const italique = await pdf.embedFont(StandardFonts.HelveticaOblique)

  // Cadre fin et bandeau bleu pastel en haut
  page.drawRectangle({ x: 24, y: 24, width: width - 48, height: height - 48, borderColor: BORDURE, borderWidth: 1 })
  page.drawRectangle({ x: 24.5, y: height - 150, width: width - 49, height: 125.5, color: CIEL })
  const logo = await pdf.embedPng(await readFile(path.join(process.cwd(), "src/assets/brand/logo-texte.png")))
  const hLogo = 40
  page.drawImage(logo, { x: marge, y: height - 100, width: (logo.width / logo.height) * hLogo, height: hLogo })
  page.drawText(a.titre, { x: marge, y: height - 132, size: 13, font: gras, color: ENCRE })
  const numero = a.numero.replace("{numero}", i.numero)
  page.drawText(numero, { x: width - marge - normal.widthOfTextAtSize(numero, 11), y: height - 132, size: 11, font: normal, color: ENCRE_DOUCE })

  let y = height - 205
  const ecrire = (texte: string, opts: { taille?: number; police?: typeof normal; couleur?: ReturnType<typeof rgb>; espace?: number } = {}) => {
    const taille = opts.taille ?? 12
    for (const l of lignes(texte, opts.police ?? normal, taille, largeur)) {
      page.drawText(l, { x: marge, y, size: taille, font: opts.police ?? normal, color: opts.couleur ?? ENCRE })
      y -= taille * 1.45
    }
    y -= opts.espace ?? 10
  }

  const date = new Intl.DateTimeFormat(i.langue === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Douala" }).format(i.date)
  const nomComplet = `${i.prenom} ${i.nom}`
  const prestations = SERVICES.filter((s) => i.services.includes(s)).map((s: Service) => t.services.noms[s].toLowerCase())

  ecrire(a.certifie, { taille: 13, couleur: ENCRE_DOUCE, espace: 4 })
  ecrire(nomComplet, { taille: 24, police: gras, espace: 6 })
  if (i.nomSalon && i.nomSalon !== nomComplet) ecrire(a.exercant.replace("{salon}", i.nomSalon), { taille: 12, couleur: ENCRE_DOUCE, espace: 8 })
  ecrire(
    a.corps.replace("{date}", date),
    { espace: 14 },
  )
  page.drawLine({ start: { x: marge, y: y + 4 }, end: { x: width - marge, y: y + 4 }, thickness: 0.8, color: BORDURE })
  y -= 18
  const champ = (nom: string, valeur: string) => {
    page.drawText(nom, { x: marge, y, size: 10, font: normal, color: ENCRE_DOUCE })
    const l = lignes(valeur, gras, 11, largeur - 150)
    l.forEach((v, k) => page.drawText(v, { x: marge + 150, y: y - k * 15, size: 11, font: gras, color: ENCRE }))
    y -= 15 * l.length + 9
  }
  champ(a.prestations, prestations.join(", ") || "—")
  champ(a.ville, i.ville)
  champ(a.dateVerification, date)
  champ(a.numeroChamp, i.numero)
  y -= 8
  ecrire(
    a.limite,
    { taille: 9.5, couleur: ENCRE_DOUCE, espace: 0 },
  )

  // Signature de l'équipe, en bas à gauche ; code QR de vérification en bas à droite
  const lienVerif = `${urlPublique()}/attestation/${i.numero}`
  const qr = await pdf.embedPng(await QRCode.toBuffer(lienVerif, { margin: 0, width: 240, color: { dark: "#2F4258", light: "#FFFFFF" } }))
  const cote = 96
  const basY = 92
  page.drawImage(qr, { x: width - marge - cote, y: basY, width: cote, height: cote })
  page.drawText(a.verifier, { x: width - marge - cote - 4 - normal.widthOfTextAtSize(a.verifier, 8.5), y: basY + cote - 10, size: 8.5, font: normal, color: ENCRE_DOUCE })

  page.drawText(a.pourEquipe, { x: marge, y: basY + 84, size: 10, font: normal, color: ENCRE_DOUCE })
  page.drawText(i.decideur, { x: marge, y: basY + 56, size: 17, font: italique, color: ACCENT })
  page.drawLine({ start: { x: marge, y: basY + 48 }, end: { x: marge + 210, y: basY + 48 }, thickness: 0.8, color: ENCRE_DOUCE })
  page.drawText(a.signe.replace("{date}", date), { x: marge, y: basY + 32, size: 9, font: normal, color: ENCRE_DOUCE })
  const lienCourt = lienVerif.replace(/^https?:\/\//, "")
  for (const [k, l] of lignes(lienCourt, normal, 8, 300).entries()) page.drawText(l, { x: marge, y: basY + 4 - k * 11, size: 8, font: normal, color: ACCENT })
  page.drawText(a.pied, { x: marge, y: 40, size: 8, font: normal, color: ENCRE_DOUCE })

  const octets = await pdf.save()
  await mkdir(path.dirname(fichierAttestation(i.numero)), { recursive: true })
  await writeFile(fichierAttestation(i.numero), octets, { mode: 0o640 })
  return octets
}
