/*
 * Service worker de Mostyle : notifications du navigateur (Web Push, gratuit).
 * Il ne met rien en cache : il affiche seulement les notifications reçues
 * et ouvre la bonne page quand on les touche.
 */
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
