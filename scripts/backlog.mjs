/*
 * Lit docs/backlog.md et en vérifie la cohérence.
 *   node scripts/backlog.mjs            → résumé et vérifications
 *   node scripts/backlog.mjs --json     → issues au format JSON (pour la publication)
 */
import { readFileSync } from "node:fs"

const texte = readFileSync("docs/backlog.md", "utf8")
const lignes = texte.split("\n")

const issues = []
let jalon = null
let courante = null
for (const ligne of lignes) {
  const j = ligne.match(/^## Jalon : (.+)$/)
  if (j) jalon = j[1].trim()
  if (/^## Travaux en parallèle/.test(ligne)) jalon = "Interfaces (phase 1)"
  if (/^## (Propositions|Vérifications|Comment|Étiquettes)/.test(ligne)) {
    courante = null
    continue
  }
  const t = ligne.match(/^### ([A-Z0-9.-]+) · (.+)$/)
  if (t) {
    courante = { id: t[1], titre: t[2].trim(), jalon, champs: {}, corps: [] }
    issues.push(courante)
    continue
  }
  if (!courante) continue
  const c = ligne.match(/^- \*\*(.+?)\*\* : (.+)$/)
  if (c && courante.corps.length === 0) {
    courante.champs[c[1]] = c[2].trim()
    continue
  }
  if (ligne.startsWith("---")) continue
  courante.corps.push(ligne)
}

for (const i of issues) {
  if (i.champs.Jalon) i.jalon = i.champs.Jalon
  i.parent = i.champs.Parent ?? null
  i.etape = i.champs.Type === "étape"
  i.priorite = i.champs["Priorité"]
  i.taille = i.champs.Taille
  i.etat = i.champs["État"]
  i.etiquettes = (i.champs["Étiquettes"] ?? "").split(",").map((s) => s.trim()).filter(Boolean)
  const d = i.champs["Dépend de"] ?? "—"
  i.dependances = d === "—" ? [] : d.split(",").map((s) => s.trim())
  i.corps = i.corps.join("\n").trim()
}

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(issues, null, 2))
  process.exit(0)
}

// Vérifications
const ids = new Set(issues.map((i) => i.id))
const erreurs = []
for (const i of issues) {
  for (const d of i.dependances) if (!ids.has(d)) erreurs.push(`${i.id} dépend de ${d}, introuvable`)
  if (i.parent && !ids.has(i.parent)) erreurs.push(`${i.id} a pour parent ${i.parent}, introuvable`)
  if (!["haute", "moyenne", "basse"].includes(i.priorite)) erreurs.push(`${i.id} : priorité « ${i.priorite} »`)
  if (!["S", "M", "L"].includes(i.taille)) erreurs.push(`${i.id} : taille « ${i.taille} »`)
  if (!["à faire", "en cours", "à vérifier", "terminé"].includes(i.etat)) erreurs.push(`${i.id} : état « ${i.etat} »`)
  if (!i.jalon) erreurs.push(`${i.id} : sans jalon`)
}
const doublons = issues.map((i) => i.id).filter((id, k, t) => t.indexOf(id) !== k)
for (const d of doublons) erreurs.push(`identifiant en double : ${d}`)
// Cycles de dépendances
const graphe = new Map(issues.map((i) => [i.id, i.dependances]))
const etat = new Map()
const visiter = (id, chemin) => {
  if (etat.get(id) === 2) return
  if (etat.get(id) === 1) return erreurs.push(`cycle : ${[...chemin, id].join(" → ")}`)
  etat.set(id, 1)
  for (const d of graphe.get(id) ?? []) visiter(d, [...chemin, id])
  etat.set(id, 2)
}
for (const id of graphe.keys()) visiter(id, [])
// Une issue terminée ne doit pas dépendre d'une issue à faire
for (const i of issues) {
  if (i.etat !== "terminé") continue
  for (const d of i.dependances) {
    const dep = issues.find((x) => x.id === d)
    if (dep && dep.etat !== "terminé") erreurs.push(`${i.id} est terminée mais dépend de ${d}, ${dep.etat}`)
  }
}

// Résumé
console.log(`Issues : ${issues.length} (dont ${issues.filter((i) => i.etat === "terminé").length} terminées)\n`)
const parJalon = {}
for (const i of issues) (parJalon[i.jalon] ??= []).push(i)
for (const [j, liste] of Object.entries(parJalon)) {
  console.log(`${j} : ${liste.length} issues`)
  for (const e of liste.filter((i) => i.etape)) {
    const enfants = liste.filter((i) => i.parent === e.id)
    console.log(`  ${e.id.padEnd(7)} ${e.titre.slice(0, 58).padEnd(58)} 1 + ${enfants.length}${e.etat === "terminé" ? "  (terminée)" : ""}`)
  }
}
const compter = (cle) => Object.entries(issues.reduce((a, i) => ((a[i[cle]] = (a[i[cle]] ?? 0) + 1), a), {})).map(([k, v]) => `${k} ${v}`).join(", ")
console.log(`\nPriorités : ${compter("priorite")}\nTailles : ${compter("taille")}`)
console.log(erreurs.length ? `\nProblèmes :\n- ${erreurs.join("\n- ")}` : "\nAucun problème : dépendances, parents, champs et cycles vérifiés.")
