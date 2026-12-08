/*
 * Publie docs/backlog.md sur GitHub avec gh :
 * étiquettes, jalons, issues, sous-issues, dépendances, tableau de suivi.
 *
 *   node scripts/publier-backlog.mjs --essai   → affiche ce qui serait fait, sans rien créer
 *   node scripts/publier-backlog.mjs           → publie
 *
 * Relançable sans doublon : les numéros créés sont gardés dans docs/backlog-github.json,
 * et une issue dont le titre commence par [identifiant] est réutilisée.
 */
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, writeFileSync } from "node:fs"

const DEPOT = "most-wilfried/Mostyle"
const PROPRIETAIRE = "most-wilfried"
const TITRE_PROJET = "Mostyle"
const FICHIER_NUMEROS = "docs/backlog-github.json"
const ESSAI = process.argv.includes("--essai")

const gh = (args, entree) => execFileSync("gh", args, { encoding: "utf8", input: entree, stdio: ["pipe", "pipe", "pipe"] }).trim()
const api = (chemin, options = []) => JSON.parse(gh(["api", chemin, ...options]) || "null")
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
const journal = (...m) => console.log(...m)

const issues = JSON.parse(execFileSync("node", ["scripts/backlog.mjs", "--json"], { encoding: "utf8" }))
const numeros = existsSync(FICHIER_NUMEROS) ? JSON.parse(readFileSync(FICHIER_NUMEROS, "utf8")) : {}
const sauver = () => !ESSAI && writeFileSync(FICHIER_NUMEROS, JSON.stringify(numeros, null, 2) + "\n")

/* ------------------------------------------------------------ étiquettes */
const COULEURS = {
  étape: "3b6195",
  page: "b4d4ec",
  fonctionnalité: "9cc3ec",
  technique: "536477",
  design: "f7d3d9",
  contenu: "d9efe5",
  juridique: "8a2e45",
  sécurité: "b42318",
  parallèle: "e1f0f9",
  proposé: "fbe6ec",
  "priorité : haute": "d93f0b",
  "priorité : moyenne": "fbca04",
  "priorité : basse": "c2e0c6",
  "taille : S": "ededed",
  "taille : M": "cccccc",
  "taille : L": "999999",
}
const etiquettesExistantes = new Set(api(`repos/${DEPOT}/labels?per_page=100`).map((l) => l.name))
for (const [nom, couleur] of Object.entries(COULEURS)) {
  if (etiquettesExistantes.has(nom)) continue
  journal(`Étiquette à créer : ${nom}`)
  if (!ESSAI) gh(["label", "create", nom, "--repo", DEPOT, "--color", couleur])
}

/* ---------------------------------------------------------------- jalons */
const DESCRIPTIONS_JALONS = {
  "Interfaces (phase 1)": "Toutes les pages avec des données d'exemple, puis la base locale et les premiers comptes.",
  "Fonctionnement (phase 2)": "Base de données, photos, catalogue réel, chat en direct, essai par IA, paiement mobile.",
  "Ouverture au public (phase 3)": "Site officiel, sauvegardes, validation juridique, pilote dans une ville.",
  Suite: "Prestations à domicile sécurisées, abonnement Pro, dressing virtuel.",
}
const jalons = Object.fromEntries(api(`repos/${DEPOT}/milestones?state=all&per_page=100`).map((m) => [m.title, m.number]))
for (const [titre, description] of Object.entries(DESCRIPTIONS_JALONS)) {
  if (jalons[titre]) continue
  journal(`Jalon à créer : ${titre}`)
  if (!ESSAI) jalons[titre] = api(`repos/${DEPOT}/milestones`, ["-f", `title=${titre}`, "-f", `description=${description}`]).number
}

/* ---------------------------------------------------------------- issues */
const existantes = new Map()
for (let page = 1; ; page++) {
  const lot = api(`repos/${DEPOT}/issues?state=all&per_page=100&page=${page}`)
  for (const i of lot) {
    const m = i.title.match(/^\[([A-Z0-9.-]+)\]/)
    if (m && !i.pull_request) existantes.set(m[1], i.number)
  }
  if (lot.length < 100) break
}

const titreGitHub = (i) => `[${i.id}] ${i.titre}`
const etiquettes = (i) => [...i.etiquettes, `priorité : ${i.priorite}`, `taille : ${i.taille}`]

function corps(i) {
  const lien = (id) => (numeros[id] ? `#${numeros[id]}` : id)
  const meta = [
    `**Identifiant** : \`${i.id}\` · **Priorité** : ${i.priorite} · **Taille** : ${i.taille} · **État** : ${i.etat}`,
    i.parent ? `**Étape** : ${lien(i.parent)}` : null,
    `**Dépend de** : ${i.dependances.length ? i.dependances.map(lien).join(", ") : "—"}`,
  ].filter(Boolean)
  // Les cases « P1-02.1 … » d'une étape deviennent des liens vers les sous-issues.
  const texte = i.corps.replace(/^- \[( |x)\] ([A-Z0-9]+-[0-9A-Z.]+) /gm, (_, c, id) => `- [${c}] ${lien(id)} `)
  return `${meta.join("\n")}\n\n${texte}\n\n---\n_Issue générée depuis [docs/backlog.md](https://github.com/${DEPOT}/blob/main/docs/backlog.md)._`
}

for (const i of issues) {
  if (numeros[i.id]) continue
  if (existantes.has(i.id)) {
    numeros[i.id] = existantes.get(i.id)
    continue
  }
  journal(`Issue à créer : ${titreGitHub(i)}`)
  if (ESSAI) continue
  const args = ["issue", "create", "--repo", DEPOT, "--title", titreGitHub(i), "--body-file", "-", "--milestone", i.jalon]
  for (const e of etiquettes(i)) args.push("--label", e)
  const url = gh(args, corps(i))
  numeros[i.id] = Number(url.split("/").pop())
  sauver()
  await pause(1200) // GitHub limite le nombre de créations par minute.
}
if (ESSAI) {
  journal(`\nEssai terminé : ${issues.filter((i) => !numeros[i.id] && !existantes.has(i.id)).length} issues seraient créées.`)
  process.exit(0)
}

/* ------------------------------ corps définitifs, sous-issues, dépendances */
const idGitHub = new Map()
const idInterne = (id) => {
  if (!idGitHub.has(id)) idGitHub.set(id, api(`repos/${DEPOT}/issues/${numeros[id]}`).id)
  return idGitHub.get(id)
}
for (const i of issues) {
  const n = numeros[i.id]
  gh(["issue", "edit", String(n), "--repo", DEPOT, "--body-file", "-"], corps(i))
  if (i.parent) {
    const dejaLies = api(`repos/${DEPOT}/issues/${numeros[i.parent]}/sub_issues?per_page=100`).map((s) => s.number)
    if (!dejaLies.includes(n)) api(`repos/${DEPOT}/issues/${numeros[i.parent]}/sub_issues`, ["-F", `sub_issue_id=${idInterne(i.id)}`])
  }
  if (i.dependances.length) {
    const dejaBloquants = api(`repos/${DEPOT}/issues/${n}/dependencies/blocked_by?per_page=100`).map((b) => b.number)
    for (const d of i.dependances) {
      if (dejaBloquants.includes(numeros[d])) continue
      try {
        api(`repos/${DEPOT}/issues/${n}/dependencies/blocked_by`, ["-F", `issue_id=${idInterne(d)}`])
      } catch (e) {
        journal(`  (dépendance ${i.id} ← ${d} gardée en texte seulement : ${String(e.stderr ?? e).split("\n")[0]})`)
      }
    }
  }
  journal(`Liens à jour : #${n} ${i.id}`)
}

/* ------------------------------------------------- fermer ce qui est fait */
for (const i of issues.filter((x) => x.etat === "terminé")) {
  const etat = api(`repos/${DEPOT}/issues/${numeros[i.id]}`).state
  if (etat !== "closed") {
    gh(["issue", "close", String(numeros[i.id]), "--repo", DEPOT, "--reason", "completed", "--comment", "Déjà livré et fusionné."])
    journal(`Fermée (terminée) : #${numeros[i.id]} ${i.id}`)
  }
}

/* ------------------------------------------------------ tableau de suivi */
const projets = JSON.parse(gh(["project", "list", "--owner", PROPRIETAIRE, "--format", "json", "--limit", "100"])).projects
let projet = projets.find((p) => p.title === TITRE_PROJET)
if (!projet) {
  projet = JSON.parse(gh(["project", "create", "--owner", PROPRIETAIRE, "--title", TITRE_PROJET, "--format", "json"]))
  journal(`Tableau créé : ${projet.url}`)
}
gh(["project", "link", String(projet.number), "--owner", PROPRIETAIRE, "--repo", DEPOT])

// Colonnes : À faire, En cours, À vérifier, Terminé (champ « Status »).
const OPTIONS = [
  { name: "À faire", color: "GRAY", description: "Pas encore commencé" },
  { name: "En cours", color: "BLUE", description: "Une seule étape à la fois" },
  { name: "À vérifier", color: "YELLOW", description: "Pull request ouverte, en attente de validation" },
  { name: "Terminé", color: "GREEN", description: "Validé et fusionné" },
]
const champs = JSON.parse(gh(["project", "field-list", String(projet.number), "--owner", PROPRIETAIRE, "--format", "json"])).fields
let statut = champs.find((f) => f.name === "Status")
const nomsActuels = (statut.options ?? []).map((o) => o.name)
if (OPTIONS.some((o) => !nomsActuels.includes(o.name))) {
  const requete = `mutation($champ: ID!, $options: [ProjectV2SingleSelectFieldOptionInput!]) {
    updateProjectV2Field(input: { fieldId: $champ, singleSelectOptions: $options }) { projectV2Field { ... on ProjectV2SingleSelectField { id } } }
  }`
  gh(["api", "graphql", "--input", "-"], JSON.stringify({ query: requete, variables: { champ: statut.id, options: OPTIONS } }))
  statut = JSON.parse(gh(["project", "field-list", String(projet.number), "--owner", PROPRIETAIRE, "--format", "json"])).fields.find((f) => f.name === "Status")
  journal("Colonnes du tableau : À faire, En cours, À vérifier, Terminé")
}
const option = (nom) => statut.options.find((o) => o.name === nom).id

// État de chaque issue dans le tableau : « À vérifier » = livré dans une pull request
// qui attend la validation du porteur du projet (#2, #91, #93, puis feat/multi-services).
const A_VERIFIER = new Set([
  "P1-02",
  "P1-02B.1",
  "PAR-01", "PAR-01.1", "PAR-01.2", "PAR-01.3",
  "P1-02C", "P1-02C.1", "P1-02C.2", "P1-02C.3", "P1-02C.4", "P1-02C.5",
  "P1-02B", "P1-02B.2", "P1-02B.3", "P1-11.5", "P1-11.3", "P1-11.4",
])
const lireTableau = () =>
  new Map(
    JSON.parse(gh(["project", "item-list", String(projet.number), "--owner", PROPRIETAIRE, "--format", "json", "--limit", "500"]))
      .items.filter((e) => e.content?.number)
      .map((e) => [e.content.number, e])
  )
let dejaDansTableau = lireTableau()
for (const i of issues) {
  const n = numeros[i.id]
  const colonne = i.etat === "terminé" ? "Terminé" : A_VERIFIER.has(i.id) ? "À vérifier" : "À faire"
  let element = dejaDansTableau.get(n)
  if (!element) {
    try {
      element = JSON.parse(gh(["project", "item-add", String(projet.number), "--owner", PROPRIETAIRE, "--url", `https://github.com/${DEPOT}/issues/${n}`, "--format", "json"]))
    } catch {
      // GitHub l'a déjà ajoutée (par exemple avec son étape) : on relit le tableau.
      dejaDansTableau = lireTableau()
      element = dejaDansTableau.get(n)
      if (!element) throw new Error(`Impossible d'ajouter #${n} au tableau`)
      if (element.status === colonne) continue
    }
  } else if (element.status === colonne) continue
  gh(["project", "item-edit", "--id", element.id, "--project-id", projet.id, "--field-id", statut.id, "--single-select-option-id", option(colonne)])
  journal(`Tableau : #${n} ${i.id} → ${colonne}`)
}

journal(`\nPublication terminée : ${issues.length} issues, tableau ${projet.url}`)
