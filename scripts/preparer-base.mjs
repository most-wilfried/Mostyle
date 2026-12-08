/*
 * Prépare .env.local : mots de passe de la base et secret des sessions, générés s'ils manquent.
 *   npm run db:preparer
 * Les valeurs ne sont jamais affichées. Les variables déjà présentes ne sont pas modifiées.
 */
import { randomBytes } from "node:crypto"
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs"

import { generateVAPIDKeys } from "web-push"

const FICHIER = ".env.local"
const contenu = existsSync(FICHIER) ? readFileSync(FICHIER, "utf8") : ""
const present = (nom) => new RegExp(`^${nom}=`, "m").test(contenu)
const valeur = (nom) => contenu.match(new RegExp(`^${nom}=(.*)$`, "m"))?.[1].trim()
const motDePasse = () => randomBytes(24).toString("hex")

const ajouts = []
if (!present("POSTGRES_ADMIN_PASSWORD")) ajouts.push(`POSTGRES_ADMIN_PASSWORD=${motDePasse()}`)
const projet = valeur("MOSTYLE_DB_PASSWORD") ?? motDePasse()
if (!present("MOSTYLE_DB_PASSWORD")) ajouts.push(`MOSTYLE_DB_PASSWORD=${projet}`)
if (!present("DATABASE_URL")) ajouts.push(`DATABASE_URL=postgresql://mostyle:${projet}@127.0.0.1:5432/mostyle_dev`)
if (!present("BETTER_AUTH_SECRET")) ajouts.push(`BETTER_AUTH_SECRET=${randomBytes(32).toString("base64")}`)
if (!present("BETTER_AUTH_URL")) ajouts.push("BETTER_AUTH_URL=http://localhost:3000")
if (!present("VAPID_PRIVATE_KEY")) {
  // Clés des notifications du navigateur (Web Push), gratuites. La clé publique peut être vue.
  const cles = generateVAPIDKeys()
  ajouts.push(`NEXT_PUBLIC_VAPID_PUBLIC_KEY=${cles.publicKey}`, `VAPID_PRIVATE_KEY=${cles.privateKey}`)
}
if (!present("SHADOW_DATABASE_URL")) ajouts.push(`SHADOW_DATABASE_URL=postgresql://mostyle:${projet}@127.0.0.1:5432/mostyle_shadow`)

if (ajouts.length === 0) {
  console.log(".env.local contient déjà la configuration de la base. Rien n'a été modifié.")
} else {
  const debut = contenu && !contenu.endsWith("\n") ? contenu + "\n" : contenu
  writeFileSync(FICHIER, `${debut}\n# Base locale (généré par npm run db:preparer)\n${ajouts.join("\n")}\n`)
  console.log(`.env.local : ${ajouts.length} variable(s) ajoutée(s) : ${ajouts.map((l) => l.split("=")[0]).join(", ")}.`)
}
chmodSync(FICHIER, 0o600)
