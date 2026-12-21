export { cn } from "cn"

/** « Vous » + verbe : applique l'accord donné par le dictionnaire (« a refusé » → « avez refusé »). */
export function accorderVous(phrase: string, accords: readonly (readonly string[])[]) {
  const accord = accords.find(([de]) => de && phrase.startsWith(de))
  return accord ? (accord[1] ?? "") + phrase.slice(accord[0].length) : phrase
}
