/* Horaires d'ouverture, en heure du Cameroun (Africa/Douala, UTC+1 toute l'année). */

export type Plage = { jour: number; debut: string; fin: string }

/** Ordre d'affichage : du lundi au dimanche. */
export const ORDRE_JOURS = [1, 2, 3, 4, 5, 6, 0]

/** Jour (0 = dimanche) et heure « HH:MM » actuels au Cameroun. */
export function maintenantCameroun(date: Date) {
  const parties = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Douala", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date)
  const val = (t: string) => parties.find((p) => p.type === t)?.value ?? ""
  const jour = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(val("weekday"))
  return { jour, heure: `${val("hour")}:${val("minute")}` }
}

export function estOuvert(plages: Plage[], date: Date) {
  const { jour, heure } = maintenantCameroun(date)
  return plages.some((p) => p.jour === jour && p.debut <= heure && heure < p.fin)
}
