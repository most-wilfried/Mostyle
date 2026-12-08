/*
 * Sauvegarde la base de développement dans sauvegardes/ (ignoré par Git).
 *   npm run db:sauvegarder
 * Restauration : voir docs/base-de-donnees.md.
 */
import { execFileSync } from "node:child_process"
import { mkdirSync, writeFileSync } from "node:fs"

mkdirSync("sauvegardes", { recursive: true })
const horodatage = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")
const fichier = `sauvegardes/mostyle_dev-${horodatage}.dump`
const dump = execFileSync("docker", ["exec", "mostyle-db", "pg_dump", "-U", "mostyle", "-d", "mostyle_dev", "-Fc"], {
  maxBuffer: 1024 * 1024 * 1024,
})
writeFileSync(fichier, dump, { mode: 0o600 })
console.log(`✓ Sauvegarde : ${fichier} (${Math.round(dump.length / 1024)} Ko)`)
