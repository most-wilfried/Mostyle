/*
 * Service worker de Mostyle.
 * 1. Notifications du navigateur (Web Push, gratuit).
 * 2. Application installée : une page « Hors connexion » quand le réseau coupe,
 *    et les fichiers publics du site (scripts, styles, icônes, photos du catalogue) gardés pour aller plus vite.
 *    Jamais de page de compte, de message, de photo d'essai ni de réponse d'API en cache.
 * Le cache ne s'active qu'avec /sw.js?cache=1 (site construit) : en développement, rien n'est gardé.
 */
const AVEC_CACHE = new URL(self.location.href).searchParams.get("cache") === "1"
const VERSION = "mostyle-v1"
const HORS_LIGNE = { fr: "/hors-ligne", en: "/en/hors-ligne" }
const FICHIERS_PUBLICS = /^\/(_next\/static\/|icons\/|ongles\/|coiffures\/|demo\/)/

/** Garde la page hors connexion (sans cookie, donc sans nom de compte) et ses styles et scripts. */
async function preparer() {
  const cache = await caches.open(VERSION)
  for (const adresse of Object.values(HORS_LIGNE)) {
    const reponse = await fetch(adresse, { credentials: "omit", cache: "no-store" })
    if (!reponse.ok) continue
    const html = await reponse.clone().text()
    await cache.put(adresse, reponse)
    const ressources = [...html.matchAll(/(?:href|src)="(\/_next\/static\/[^"]+)"/g)].map((m) => m[1])
    await Promise.all([...new Set(ressources)].map((r) => cache.add(r).catch(() => {})))
  }
  await cache.addAll(["/icons/icon-192.png", "/icons/icon-512.png"]).catch(() => {})
}

self.addEventListener("install", (event) => {
  if (AVEC_CACHE) event.waitUntil(preparer().catch(() => {}))
  self.skipWaiting()
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cles) => Promise.all(cles.filter((c) => !AVEC_CACHE || c !== VERSION).map((c) => caches.delete(c))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener("fetch", (event) => {
  if (!AVEC_CACHE) return
  const requete = event.request
  if (requete.method !== "GET") return
  const url = new URL(requete.url)
  if (url.origin !== self.location.origin) return

  // Pages : toujours le réseau ; la page hors connexion seulement si le réseau ne répond pas.
  if (requete.mode === "navigate") {
    const langue = url.pathname === "/en" || url.pathname.startsWith("/en/") ? "en" : "fr"
    event.respondWith(fetch(requete).catch(async () => (await caches.match(HORS_LIGNE[langue])) || Response.error()))
    return
  }

  // Fichiers publics qui ne changent pas : le cache d'abord, puis le réseau.
  if (FICHIERS_PUBLICS.test(url.pathname) && !requete.headers.has("RSC")) {
    event.respondWith(
      caches.match(requete).then(
        (trouve) =>
          trouve ||
          fetch(requete).then((reponse) => {
            if (reponse.ok && reponse.type === "basic") {
              const copie = reponse.clone()
              caches.open(VERSION).then((c) => c.put(requete, copie))
            }
            return reponse
          }),
      ),
    )
  }
})

self.addEventListener("push", (event) => {
  if (!event.data) return
  let donnees
  try {
    donnees = event.data.json()
  } catch {
    return
  }
  event.waitUntil(
    self.registration.showNotification(donnees.titre || "Mostyle", {
      body: donnees.texte || "",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      tag: donnees.tag || undefined,
      renotify: Boolean(donnees.tag),
      data: { url: donnees.url || "/" },
    }),
  )
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  // Seulement une adresse du site lui-même.
  const cible = new URL(event.notification.data?.url || "/", self.location.origin)
  if (cible.origin !== self.location.origin) return
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((fenetres) => {
      for (const f of fenetres) {
        if ("focus" in f) {
          f.navigate(cible.href)
          return f.focus()
        }
      }
      return self.clients.openWindow(cible.href)
    }),
  )
})
