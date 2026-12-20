/*
 * Couleurs proposées à l'essai (cheveux, vernis). Ce sont des données de produit, pas des couleurs
 * du site : elles ne servent qu'aux pastilles d'aperçu et à la consigne du service de retouche.
 * La personne peut aussi choisir n'importe quelle couleur dans la palette (« Personnaliser »).
 */
export type Couleur = { slug: string; nom: string; en: string; hex: string; consigne: string }

export const COULEURS_CHEVEUX: Couleur[] = [
  { slug: "noir", nom: "Noir", en: "Black", hex: "#1c1815", consigne: "natural jet black" },
  { slug: "brun-fonce", nom: "Brun foncé", en: "Dark brown", hex: "#3a281e", consigne: "dark brown" },
  { slug: "marron", nom: "Marron", en: "Brown", hex: "#5b3a22", consigne: "medium chocolate brown" },
  { slug: "chatain", nom: "Châtain", en: "Chestnut", hex: "#7b5232", consigne: "light chestnut brown" },
  { slug: "blond-miel", nom: "Blond miel", en: "Honey blonde", hex: "#b8874c", consigne: "honey blonde" },
  { slug: "bordeaux", nom: "Bordeaux", en: "Burgundy", hex: "#5d1a2c", consigne: "deep burgundy red" },
  { slug: "cuivre", nom: "Cuivré", en: "Copper", hex: "#9b4a25", consigne: "copper red" },
  { slug: "gris-argent", nom: "Gris argent", en: "Silver grey", hex: "#b8bbbf", consigne: "silver grey" },
]

export const COULEURS_ONGLES: Couleur[] = [
  { slug: "rouge", nom: "Rouge", en: "Red", hex: "#b3122b", consigne: "classic red" },
  { slug: "rose", nom: "Rose", en: "Pink", hex: "#e58aa6", consigne: "soft pink" },
  { slug: "nude", nom: "Nude", en: "Nude", hex: "#d8b39b", consigne: "nude beige" },
  { slug: "blanc", nom: "Blanc", en: "White", hex: "#f3f1ec", consigne: "milky white" },
  { slug: "noir", nom: "Noir", en: "Black", hex: "#151515", consigne: "black" },
  { slug: "bordeaux", nom: "Bordeaux", en: "Burgundy", hex: "#5d1a2c", consigne: "deep burgundy" },
  { slug: "bleu-nuit", nom: "Bleu nuit", en: "Navy", hex: "#1e2a52", consigne: "navy blue" },
]

const HEX = /^#[0-9a-f]{6}$/i

/**
 * Lit le choix envoyé par le formulaire : vide (couleur du modèle), un slug de la liste,
 * ou une couleur de la palette (#rrggbb). Renvoie la description pour la consigne, ou null.
 */
export function lireCouleur(valeur: string, liste: Couleur[]): { valeur: string; consigne: string } | null {
  const c = liste.find((x) => x.slug === valeur)
  if (c) return { valeur: c.slug, consigne: `${c.consigne} (hex ${c.hex})` }
  if (HEX.test(valeur)) return { valeur: valeur.toLowerCase(), consigne: `${decrireCouleur(valeur)} (hex ${valeur.toLowerCase()})` }
  return null
}

/** Description en anglais d'une couleur de la palette, pour la consigne (« dark red », « light brown »…). */
export function decrireCouleur(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const s = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1))
  let h = 0
  if (max !== min) {
    if (max === r) h = ((g - b) / (max - min)) % 6
    else if (max === g) h = (b - r) / (max - min) + 2
    else h = (r - g) / (max - min) + 4
    h = (h * 60 + 360) % 360
  }
  if (l < 0.1) return "black"
  if (l > 0.93) return "white"
  const clarte = l < 0.25 ? "very dark " : l < 0.4 ? "dark " : l > 0.75 ? "very light " : l > 0.6 ? "light " : ""
  if (s < 0.15) return `${clarte}grey`
  const teinte =
    h < 15 || h >= 345
      ? "red"
      : h < 40
        ? l < 0.5
          ? "brown"
          : "orange"
        : h < 65
          ? l < 0.45
            ? "olive brown"
            : "golden blonde"
          : h < 160
            ? "green"
            : h < 200
              ? "teal"
              : h < 255
                ? "blue"
                : h < 290
                  ? "purple"
                  : h < 345
                    ? "pink"
                    : "red"
  return `${clarte}${s < 0.35 ? "muted " : ""}${teinte}`.trim()
}
