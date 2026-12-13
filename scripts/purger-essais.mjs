/*
 * Supprime les essais dont la durée de conservation (30 jours sans accord de présentation)
 * est passée, avec leur photo.  →  npm run essais:purger
 * À lancer une fois par jour sur le serveur (tâche planifiée). Le site fait aussi ce
 * nettoyage quand une personne ouvre ses essais.
 */
import { existsSync, rmSync } from "node:fs"
import path from "node:path"

import pg from "pg"

if (existsSync(".env.local")) process.loadEnvFile(".env.local")
const ID = /^[a-z0-9-]+$/i

const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
await client.connect()
try {
  const { rows } = await client.query(`delete from essai where "supprimerLe" <= now() returning id, "userId"`)
  for (const e of rows)
    if (ID.test(e.id) && ID.test(e.userId))
      for (const f of [`${e.id}.webp`, `${e.id}-resultat.webp`]) rmSync(path.join("stockage", "essais", e.userId, f), { force: true })
  console.log(`✓ ${rows.length} essai(s) expiré(s) supprimé(s).`)
} finally {
  await client.end()
}
