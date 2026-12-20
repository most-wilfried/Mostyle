/*
 * Modèles d'ongles proposés à l'essai, chacun avec une photo sous licence Unsplash
 * (src/data/photos-ongles.json, fichiers dans public/ongles/). Données d'exemple.
 * `consigne` décrit le modèle au service de retouche, en anglais, pour les dix doigts :
 * un ongle caché sur la photo est complété dans le même style que les autres.
 */
import PHOTOS from "./photos-ongles.json"

export type PhotoOngles = { fichier: string; largeur: number; hauteur: number; auteur: string; source: string; lien: string; licence: string }

export type ModeleOngles = {
  slug: string
  nom: string
  resume: string
  en: { nom: string; resume: string }
  consigne: string
  /** Pose d'ongles (capsules, gel allongé) : l'ongle peut dépasser du bout du doigt. */
  allonge?: boolean
  photo: PhotoOngles
}

type SansPhoto = Omit<ModeleOngles, "photo">

const LISTE: SansPhoto[] = [
  {
    slug: "nude-naturel",
    nom: "Nude naturel",
    resume: "Beige rosé brillant, ongles courts et carrés.",
    en: { nom: "Natural nude", resume: "Glossy pinkish beige, short square nails." },
    consigne: "glossy nude pinkish-beige nail polish on every nail, smooth even coat, short natural length with softly squared tips",
  },
  {
    slug: "rouge-classique",
    nom: "Rouge classique",
    resume: "Rouge vif et brillant, ongles courts.",
    en: { nom: "Classic red", resume: "Bright glossy red, short nails." },
    consigne: "glossy bright classic red nail polish on every nail, smooth even coat, short rounded length",
  },
  {
    slug: "blanc-lait-coeurs",
    nom: "Blanc lait et cœurs",
    resume: "Blanc laiteux, petits cœurs et pois roses, en amande.",
    en: { nom: "Milky white hearts", resume: "Milky white, small pink hearts and dots, almond shape." },
    consigne:
      "medium almond nails in sheer milky white; most nails decorated with tiny pink hearts or small pink polka dots, one or two with a thin pink heart outline, glossy finish",
    allonge: true,
  },
  {
    slug: "bleu-nuit-et-or",
    nom: "Bleu nuit et or",
    resume: "Bleu nuit, or chromé et marbré blanc, en amande.",
    en: { nom: "Navy and gold", resume: "Navy blue, chrome gold and white marble, almond shape." },
    consigne:
      "medium almond nails alternating glossy navy blue and mirror gold chrome, the ring finger in white marble with fine gold veins, a thin gold swirl on some navy nails",
    allonge: true,
  },
  {
    slug: "abstrait-multicolore",
    nom: "Abstrait multicolore",
    resume: "Taches jaune, bleu, rouge et orange, ongles courts.",
    en: { nom: "Multicolour abstract", resume: "Yellow, blue, red and orange blobs, short nails." },
    consigne:
      "short oval nails with playful abstract art: overlapping blobs of yellow, cobalt blue, red, orange and white on a nude base, each nail slightly different, glossy",
  },
  {
    slug: "champagne-chrome",
    nom: "Champagne chrome",
    resume: "Doré champagne nacré, en amande.",
    en: { nom: "Champagne chrome", resume: "Pearly champagne gold, almond shape." },
    consigne: "medium almond nails in pearly champagne gold chrome with a soft metallic shine on every nail",
    allonge: true,
  },
  {
    slug: "chrome-rose-argent",
    nom: "Chrome rose et argent",
    resume: "Rose chromé, reliefs argent en 3D, ongles longs pointus.",
    en: { nom: "Rose and silver chrome", resume: "Rose chrome, 3D silver relief, long pointed nails." },
    consigne:
      "long stiletto nail extensions: most nails in rose-pink mirror chrome, accent nails in milky white or clear with raised 3D liquid-silver chrome lines and drops, a small silver stud on one nail",
    allonge: true,
  },
  {
    slug: "degrade-rouge-lignes",
    nom: "Dégradé rouge et lignes",
    resume: "Rouge fondu vers le transparent, lignes argent, pointus.",
    en: { nom: "Red fade with lines", resume: "Red fading to clear, silver lines, pointed nails." },
    consigne:
      "long stiletto nail extensions with a red to clear-pink airbrush fade from tip to base, thin silver chrome line art and swirls on every nail",
    allonge: true,
  },
  {
    slug: "love-rouge",
    nom: "Love rouge",
    resume: "Rouge framboise, demi-lune nude, lettres « love ».",
    en: { nom: "Red love", resume: "Raspberry red, nude half-moon, \"love\" lettering." },
    consigne:
      "medium almond nails in glossy raspberry red with a nude half-moon at the cuticle; two accent nails carry the word love written in thin white cursive",
    allonge: true,
  },
  {
    slug: "lilas-graphique",
    nom: "Lilas graphique",
    resume: "Lilas pâle, un ongle aux lignes noires.",
    en: { nom: "Graphic lilac", resume: "Pale lilac, one nail with black lines." },
    consigne:
      "short squoval nails in glossy pale lilac grey; the ring finger nail has a white base with thin crossing black geometric lines",
  },
  {
    slug: "mauve-feuille-argent",
    nom: "Mauve et feuille argent",
    resume: "Vieux rose, éclats de feuille argent et or.",
    en: { nom: "Mauve with silver foil", resume: "Dusty rose, flakes of silver and gold foil." },
    consigne:
      "medium oval nails in glossy dusty mauve pink; some accent nails covered with flakes of silver and gold metallic foil",
  },
  {
    slug: "pastels-glaces",
    nom: "Pastels glacés",
    resume: "Une couleur pastel par ongle, effet glacé.",
    en: { nom: "Glazed pastels", resume: "One pastel shade per nail, glazed effect." },
    consigne:
      "short rounded nails, each nail a different soft pastel with a pearly glazed sheen: lilac, butter yellow, sage mint, peach, milky white",
  },
  {
    slug: "french-bleu-chrome",
    nom: "French bleu chrome",
    resume: "Blanc laiteux, bout bleu chromé fondu.",
    en: { nom: "Blue chrome French", resume: "Milky white, blurred blue chrome tip." },
    consigne:
      "medium square nails in milky white with a soft periwinkle blue fade towards the tip and a thin iridescent blue chrome French tip line",
  },
  {
    slug: "french-violet-paillettes",
    nom: "French violet pailleté",
    resume: "Blanc lilas, bout violet foncé pailleté, en amande.",
    en: { nom: "Purple glitter French", resume: "Lilac white, dark purple glitter tip, almond shape." },
    consigne: "medium almond nails in milky lilac white with a deep purple glitter French tip in a curved line on every nail",
    allonge: true,
  },
  {
    slug: "hiver-arbres-flocons",
    nom: "Hiver, arbres et flocons",
    resume: "Bleu glacé, bleu nuit, arbres blancs et flocons.",
    en: { nom: "Winter trees", resume: "Icy blue, navy, white trees and snowflakes." },
    consigne:
      "short square nails mixing icy light blue glitter, white and navy blue; accent nails with a painted bare winter tree (white on navy, navy on white) and a small white snowflake",
  },
]

const PHOTOS_ONGLES = PHOTOS as Record<string, PhotoOngles>

export const MODELES_ONGLES: ModeleOngles[] = LISTE.map((m) => ({ ...m, photo: PHOTOS_ONGLES[m.slug] }))

export function modeleOngles(slug: string) {
  return MODELES_ONGLES.find((m) => m.slug === slug) ?? null
}
