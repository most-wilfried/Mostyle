# Images de démonstration à fournir

Les 10 images sont en place depuis le 13 décembre 2026. Elles ont été générées par IA (ChatGPT) et fournies par l'équipe. Elles sont affichées comme « Photo d'exemple · Simulation », avec le crédit « ChatGPT · IA ». Les originaux PNG sont gardés hors du dépôt. Pour remplacer une image, garder le même nom de fichier et le même format.

Chaque paire doit montrer **la même personne** : même visage, même pose, même lumière, même fond, mêmes vêtements. Seule la coiffure change.

## Format commun

- Portrait vertical, rapport 6:7 : 1200 × 1400 px.
- JPEG ou WebP, moins de 400 Ko.
- Visage et épaules visibles, regard face ou trois quarts, fond uni ou flou.
- Photo réaliste. Ni dessin, ni rendu 3D, ni texte, ni logo.
- Si l'image est générée par IA, elle reste signalée « Photo d'exemple · Simulation » sur le site.

## Liste

Dossier : `public/demo/`.

| Fichier | Personne | Coiffure |
| --- | --- | --- |
| `femme-avant.jpg` | Femme A | Cheveux naturels attachés ou courts (départ) |
| `femme-afro.jpg` | Femme A | Afro naturel volumineux |
| `femme-box-braids.jpg` | Femme A | Box braids |
| `femme-knotless.jpg` | Femme A | Knotless braids |
| `femme-chignon.jpg` | Femme A | Chignon haut |
| `homme-avant.jpg` | Homme B | Cheveux courts bouclés (départ) |
| `homme-degrade.jpg` | Homme B | Dégradé américain |
| `homme-waves.jpg` | Homme B | Waves |
| `homme-twists.jpg` | Homme B | Twists courts |
| `homme-barbe.jpg` | Homme B | Même coupe, barbe taillée |

L'avant / après de l'accueil reprend `femme-avant.jpg` et `femme-afro.jpg`.

## Où les brancher

Les choix sont centralisés dans `src/data/photos-demo.ts` (`HERO_DEMO`, `MODELES_DEMO`, `UNIVERS_DEMO`). Une fois les fichiers déposés, il suffit de remplacer les noms de fichiers à cet endroit et d'ajouter leur fiche (auteur ou outil, licence) dans `docs/images.md`.
