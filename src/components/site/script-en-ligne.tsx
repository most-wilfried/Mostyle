"use client"

/*
 * Script exécuté pendant la lecture du HTML, avant le premier affichage
 * (méthode recommandée par la documentation de Next.js).
 * Sur le navigateur, le type « text/plain » évite l'avertissement de React
 * quand la balise est redessinée (navigation, page 404, mise à jour à chaud).
 */
export function ScriptEnLigne({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
