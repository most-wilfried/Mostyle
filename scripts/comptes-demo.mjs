/*
 * Comptes de démonstration, pour se connecter pendant le développement.
 *   npm run demo:creer       → crée (ou recrée) les comptes et une conversation d'exemple
 *   npm run demo:supprimer   → supprime tous les comptes de démonstration
 *
 * À SUPPRIMER AVANT L'OUVERTURE AU PUBLIC. Le mot de passe « 12345678 » ne respecte pas
 * les règles du site : ces comptes sont écrits directement en base, sans passer par le formulaire.
 */
import { randomUUID } from "node:crypto"
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs"
import path from "node:path"

import { hashPassword } from "better-auth/crypto"
import pg from "pg"

import { positionApprochee } from "../src/data/quartiers.ts"

if (existsSync(".env.local")) process.loadEnvFile(".env.local")
const MOT_DE_PASSE = "12345678"

const COMPTES = [
  { email: "client@gmail.com", prenom: "Junior", nom: "Démo", telephone: "+237677000001", genre: "homme", ville: "Douala", role: "utilisateur", connexion: true },
  { email: "professionnel@gmail.com", prenom: "Kévin", nom: "Démo", telephone: "+237677000002", genre: "homme", ville: "Douala", role: "utilisateur", connexion: true,
    pro: { nomSalon: "Kévin Barber (démo)", services: ["barbier", "coiffure"], specialites: ["degrades", "contours-motifs", "barbe"], deplacement: "les-deux", clientele: "hommes", quartier: "Akwa",
      presentation: "Dégradés, contours, barbe et twists. Au salon à Akwa, ou chez vous à Douala.",
      realisations: [
        ["Dégradé américain", "barbier", "degrade-americain", 2500],
        ["Barbe taillée et contours", "barbier", "barbe-taillee", 1500],
        ["Twists courts", "coiffure", "twists-homme", 5000],
        ["Waves", "coiffure", "waves", 3000],
      ] } },
  { email: "admin@gmail.com", prenom: "Admin", nom: "Mostyle", telephone: "+237677000003", genre: null, ville: "Douala", role: "administrateur", connexion: true },
  // Professionnelles fictives sans mot de passe (impossible de s'y connecter), pour les suggestions.
  { email: "awa.demo@exemple.invalid", prenom: "Awa", nom: "Démo", telephone: null, genre: "femme", ville: "Douala", role: "utilisateur", connexion: false,
    pro: { nomSalon: "Awa Tresses (démo)", services: ["coiffure"], specialites: ["tresses", "vanilles-twists", "cheveux-naturels"], deplacement: "domicile", clientele: "tous", quartier: "Bonapriso",
      presentation: "Tresses, twists et nattes collées, pour elle comme pour lui.",
      realisations: [
        ["Box braids moyennes", "coiffure", "box-braids", 12000],
        ["Knotless braids", "coiffure", "knotless-braids", 15000],
        ["Vanilles", "coiffure", "vanilles", 8000],
        ["Tresses fulani", "coiffure", "tresses-fulani", 10000],
      ] } },
  { email: "grace.demo@exemple.invalid", prenom: "Grâce", nom: "Démo", telephone: null, genre: "femme", ville: "Douala", role: "utilisateur", connexion: false,
    pro: { nomSalon: "Grâce Nails (démo)", services: ["manucure", "ongles", "pedicure"], specialites: ["semi-permanent", "gel", "nail-art", "soin-pieds"], deplacement: "salon", clientele: "femmes", quartier: "Bali",
      presentation: "Pose gel, capsules et nail art." } },
]

const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
await client.connect()
const emails = COMPTES.map((c) => c.email)
try {
  await client.query("begin")
  // Supprimer d'abord les comptes de démonstration (les tables liées suivent par cascade).
  const { rowCount } = await client.query(`delete from "user" where email = any($1)`, [emails])
  // Photos de réalisations dont la fiche n'existe plus (supprimée avec les comptes).
  const dossier = path.join("stockage", "realisations")
  if (existsSync(dossier)) {
    const { rows } = await client.query("select id from realisation")
    const gardes = new Set(rows.map((r) => r.id))
    for (const d of readdirSync(dossier)) if (!gardes.has(d) && /^[a-z0-9]+$/i.test(d)) rmSync(path.join(dossier, d), { recursive: true, force: true })
  }
  // Photos d'essai des comptes qui n'existent plus.
  const dossierEssais = path.join("stockage", "essais")
  if (existsSync(dossierEssais)) {
    const { rows } = await client.query(`select id from "user"`)
    const comptes = new Set(rows.map((r) => r.id))
    for (const d of readdirSync(dossierEssais)) if (!comptes.has(d) && /^[a-z0-9-]+$/i.test(d)) rmSync(path.join(dossierEssais, d), { recursive: true, force: true })
  }
  if (process.argv.includes("--supprimer")) {
    await client.query("commit")
    console.log(`✓ ${rowCount} compte(s) de démonstration supprimé(s).`)
    process.exit(0)
  }
  const ids = {}
  const hash = await hashPassword(MOT_DE_PASSE)
  for (const c of COMPTES) {
    const id = randomUUID()
    ids[c.email] = id
    await client.query(
      `insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt", prenom, nom, telephone, role, genre, ville)
       values ($1, $2, $3, true, now(), now(), $4, $5, $6, $7, $8, $9)`,
      [id, `${c.prenom} ${c.nom}`, c.email, c.prenom, c.nom, c.telephone, c.role, c.genre, c.ville],
    )
    if (c.connexion)
      await client.query(
        `insert into account (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
         values ($1, $2, 'credential', $2, $3, now(), now())`,
        [randomUUID(), id, hash],
      )
    if (c.pro)
      await client.query(
        `insert into professionnel (id, "userId", "nomSalon", services, specialites, deplacement, clientele, ville, quartier, presentation, statut, "majLe", position)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'actif', now(), ST_SetSRID(ST_MakePoint($11::float8, $12::float8), 4326)::geography)`,
        [(c.proId = randomUUID()), id, c.pro.nomSalon, c.pro.services, c.pro.specialites ?? [], c.pro.deplacement, c.pro.clientele, c.ville, c.pro.quartier, c.pro.presentation,
          positionApprochee(c.ville, c.pro.quartier)?.lng, positionApprochee(c.ville, c.pro.quartier)?.lat],
      )
    // Réalisations d'exemple : photos Unsplash du catalogue (public/coiffures, créditées dans
    // src/data/photos-coiffures.json), copiées dans stockage/ comme une vraie réalisation.
    for (const [i, [titre, service, slug, prix]] of (c.pro?.realisations ?? []).entries()) {
      const rid = randomUUID().replaceAll("-", "")
      const source = path.join("public", "coiffures", `${slug}.jpg`)
      if (!existsSync(source)) continue
      mkdirSync(path.join("stockage", "realisations", rid), { recursive: true })
      copyFileSync(source, path.join("stockage", "realisations", rid, "face.jpg"))
      await client.query(
        `insert into realisation (id, "professionnelId", titre, service, coiffure, description, prix, "creeLe", "majLe")
         values ($1, $2, $3, $4, $5, 'Photo d''exemple (Unsplash), pour la démonstration.', $6, now() - ($7 || ' days')::interval, now())`,
        [rid, c.proId, titre, service, slug, prix, String(i)],
      )
      await client.query(
        `insert into realisation_vue (id, "realisationId", vue, fichier, largeur, hauteur) values ($1, $2, 'face', $3, 900, 1050)`,
        [randomUUID(), rid, `/medias/realisations/${rid}/face.jpg`],
      )
    }
  }

  // Conversation d'exemple entre le client et le barbier, avec un rendez-vous proposé.
  const cli = ids["client@gmail.com"], pro = ids["professionnel@gmail.com"]
  const conv = randomUUID()
  await client.query(`insert into conversation (id, "clientId", "professionnelId", "majLe") values ($1, $2, $3, now())`, [conv, cli, pro])
  const demain = new Date()
  demain.setDate(demain.getDate() + 1)
  demain.setHours(10, 0, 0, 0)
  const rdv = randomUUID()
  await client.query(
    `insert into rendez_vous (id, "conversationId", "clientId", "professionnelId", "proposePar", prestation, debut, "dureeMinutes", lieu, prix, statut, "majLe")
     values ($1, $2, $3, $4, $4, 'barbier', $5, 45, 'salon', 2500, 'propose', now())`,
    [rdv, conv, cli, pro, demain],
  )
  const messages = [
    [cli, "texte", "Bonjour, je voudrais un dégradé américain avec la barbe. Vous avez de la place demain ?", null, -50],
    [pro, "texte", "Bonjour Junior ! Oui, demain matin c'est possible. Je vous propose 10 h au salon.", null, -40],
    [pro, "rendez_vous", "propose", rdv, -39],
  ]
  for (const [auteur, type, texte, rdvId, minutes] of messages)
    await client.query(
      `insert into message (id, "conversationId", "auteurId", type, texte, "rendezVousId", "creeLe") values ($1, $2, $3, $4, $5, $6, now() + ($7 || ' minutes')::interval)`,
      [randomUUID(), conv, auteur, type, texte, rdvId, String(minutes)],
    )
  await client.query("commit")
  console.log("✓ Comptes de démonstration prêts (mot de passe : 12345678)")
  for (const c of COMPTES.filter((x) => x.connexion)) console.log(`  ${c.email.padEnd(26)} ${c.role === "administrateur" ? "administrateur" : c.pro ? "professionnel" : "client"}`)
  console.log("  + 2 professionnelles fictives sans connexion, 8 réalisations d'exemple et une conversation.")
} catch (e) {
  await client.query("rollback")
  throw e
} finally {
  await client.end()
}
