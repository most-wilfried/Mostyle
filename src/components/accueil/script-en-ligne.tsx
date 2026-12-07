"use client"

/*
 * Script exécuté pendant la lecture du HTML, avant le premier affichage
 * (méthode recommandée par la documentation de Next.js).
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
