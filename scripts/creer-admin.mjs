/*
 * Crée un compte administrateur depuis le serveur (le rôle ne peut jamais venir d'un formulaire public).
 *   npm run admin:creer -- --email x@y.z --prenom "Prénom" --nom "Nom" --mot-de-passe "…" [--telephone +2376…]
 * Le mot de passe est écrit chiffré (Better Auth). Si l'adresse existe déjà, rien n'est modifié.
 * À la première connexion, le site demande d'activer le code à deux facteurs (Google Authenticator).
 */
import { randomUUID } from "node:crypto"
import { existsSync } from "node:fs"
import { parseArgs } from "node:util"

import { hashPassword } from "better-auth/crypto"
import pg from "pg"

if (existsSync(".env.local")) process.loadEnvFile(".env.local")
const { values: v } = parseArgs({
  options: { email: { type: "string" }, prenom: { type: "string" }, nom: { type: "string" }, "mot-de-passe": { type: "string" }, telephone: { type: "string" } },
})
const email = (v.email ?? "").trim().toLowerCase()
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !v.prenom?.trim() || !v.nom?.trim() || (v["mot-de-passe"] ?? "").length < 8) {
  console.error("Usage : npm run admin:creer -- --email … --prenom … --nom … --mot-de-passe … (8 caractères au moins)")
  process.exit(1)
}
const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
await client.connect()
try {
  const { rows } = await client.query(`select id from "user" where email = $1`, [email])
  if (rows.length) {
    console.log(`Un compte existe déjà avec ${email} : rien n'a été modifié.`)
    process.exit(0)
  }
  const id = randomUUID()
  const prenom = v.prenom.trim()
  const nom = v.nom.trim()
  await client.query("begin")
  await client.query(
    `insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt", prenom, nom, telephone, role)
     values ($1, $2, $3, false, now(), now(), $4, $5, $6, 'administrateur')`,
    [id, `${prenom} ${nom}`, email, prenom, nom, v.telephone?.trim() || null],
  )
  await client.query(
    `insert into account (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt") values ($1, $2, 'credential', $2, $3, now(), now())`,
    [randomUUID(), id, await hashPassword(v["mot-de-passe"])],
  )
  await client.query(
    `insert into journal_admin (id, "auteurId", "auteurNom", action, "cibleId", "cibleNom", detail, "creeLe") values ($1, null, 'Serveur', 'compte_cree', $2, $3, 'admin', now())`,
    [randomUUID(), id, `${prenom} ${nom}`],
  )
  await client.query("commit")
  console.log(`✓ Administrateur créé : ${prenom} ${nom} <${email}>. Activez le code à deux facteurs à la première connexion.`)
} catch (e) {
  await client.query("rollback").catch(() => {})
  console.error("Échec :", e.message)
  process.exit(1)
} finally {
  await client.end()
}
