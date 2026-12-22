/*
 * Place au centre de leur quartier les profils professionnels qui n'ont pas encore de position.
 *   npm run db:placer
 * Ne touche pas aux positions déjà enregistrées (GPS ou quartier). Sans risque : à relancer quand on veut.
 */
import { existsSync } from "node:fs"

import pg from "pg"

import { positionApprochee } from "../src/data/quartiers.ts"

if (existsSync(".env.local")) process.loadEnvFile(".env.local")
const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
await client.connect()
try {
  const { rows } = await client.query(`select id, ville, quartier from professionnel where position is null`)
  let places = 0
  const horsListe = []
  for (const p of rows) {
    const point = positionApprochee(p.ville, p.quartier)
    if (!point) {
      horsListe.push(`${p.quartier}, ${p.ville}`)
      continue
    }
    await client.query(`update professionnel set position = ST_SetSRID(ST_MakePoint($1::float8, $2::float8), 4326)::geography, "positionPrecise" = false where id = $3`, [point.lng, point.lat, p.id])
    places++
  }
  console.log(`${places} profil(s) placé(s) sur ${rows.length} sans position.`)
  if (horsListe.length) console.log(`Ville hors liste, à placer depuis le profil : ${horsListe.join(" ; ")}`)
} finally {
  await client.end()
}
