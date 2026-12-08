/*
 * Vérifie la connexion à la base locale.
 *   npm run db:check
 * Affiche seulement la version, le nom de la base, l'utilisateur et le résultat. Jamais le mot de passe.
 */
import { existsSync } from "node:fs"
import pg from "pg"

if (existsSync(".env.local")) process.loadEnvFile(".env.local")
if (!process.env.DATABASE_URL) {
  console.error("✗ DATABASE_URL absente. Lancer d'abord : npm run db:preparer")
  process.exit(1)
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000 })
try {
  await client.connect()
  const { rows } = await client.query(
    `select current_database() as base, current_user as utilisateur,
            current_setting('server_version') as version,
            (select rolsuper from pg_roles where rolname = current_user) as administrateur,
            (select extversion from pg_extension where extname = 'postgis') as postgis`,
  )
  const r = rows[0]
  console.log(`PostgreSQL ${r.version}`)
  console.log(`Base : ${r.base}`)
  console.log(`Utilisateur : ${r.utilisateur}${r.administrateur ? " (ADMINISTRATEUR : anormal)" : " (sans droits d'administrateur)"}`)
  console.log(`PostGIS : ${r.postgis ?? "absent"}`)
  console.log(r.administrateur || !r.postgis ? "✗ Connexion réussie, mais la configuration est à revoir." : "✓ Connexion réussie.")
  process.exitCode = r.administrateur || !r.postgis ? 1 : 0
} catch (e) {
  console.error(`✗ Connexion impossible (${e.code ?? e.message}). La base est-elle démarrée ? npm run db:start`)
  process.exitCode = 1
} finally {
  await client.end().catch(() => {})
}
