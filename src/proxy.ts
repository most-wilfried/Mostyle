import { NextResponse, type NextRequest } from "next/server"

/*
 * Choix de la langue.
 * - Français : adresses sans préfixe (/coiffures), servies en interne par /fr/coiffures.
 * - Anglais : adresses en /en (/en/coiffures).
 * - /fr/... redirige vers l'adresse sans préfixe, pour n'avoir qu'une adresse par page.
 * - Sans préfixe : le choix gardé dans le cookie, sinon la langue du navigateur.
 */
const COOKIE_LANGUE = "mostyle-langue"

function prefereAnglais(entete: string | null) {
  if (!entete) return false
  for (const partie of entete.toLowerCase().split(",")) {
    const code = partie.trim().split(";")[0]
    if (code.startsWith("fr")) return false
    if (code.startsWith("en")) return true
  }
  return false
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname === "/en" || pathname.startsWith("/en/")) return NextResponse.next()

  if (pathname === "/fr" || pathname.startsWith("/fr/")) {
    const url = request.nextUrl.clone()
    url.pathname = pathname.slice(3) || "/"
    return NextResponse.redirect(url)
  }

  const choix = request.cookies.get(COOKIE_LANGUE)?.value
  const anglais = choix ? choix === "en" : prefereAnglais(request.headers.get("accept-language"))
  const url = request.nextUrl.clone()
  if (anglais) {
    url.pathname = pathname === "/" ? "/en" : `/en${pathname}`
    return NextResponse.redirect(url)
  }
  url.pathname = pathname === "/" ? "/fr" : `/fr${pathname}`
  return NextResponse.rewrite(url)
}

export const config = {
  // Tout sauf les fichiers internes de Next.js et les fichiers (icônes, images, manifeste…).
  matcher: ["/((?!_next|api|.*\\..*).*)"],
}
