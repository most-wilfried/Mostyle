# Licences des composants

Dernière mise à jour : 7 décembre 2026.

## Composants 21st.dev

| Composant | Fichier source | Licence | Décision |
| --- | --- | --- | --- |
| `shader-animation` | `docs/composants-21st/shader-animation.tsx.txt` | **Non vérifiée** : la page 21st.dev du composant n'a pas pu être consultée (lien non disponible). | **Non intégré.** L'ouverture utilise un fond WebGL écrit pour Mostyle (`src/components/accueil/ouverture.tsx`), sans reprendre son code. Il ne dépend pas de `three`. |
| `concrete-hall-showroom` | `docs/composants-21st/concrete-hall-showroom.tsx.txt` | **Non vérifiée**, pour la même raison. L'original contient aussi le nom, les textes et les images de son auteur, chargés depuis son site. | **Non intégré.** La section Univers utilise trois cartes HTML. |

Ces deux composants ne seront intégrés qu'après lecture de leur licence sur leur page 21st.dev. Le résultat sera noté ici.

### Pourquoi les cartes plutôt que la galerie 3D

La galerie 3D est écartée pour cette version, pour trois raisons :
- **Licence** : elle n'est pas vérifiée.
- **Poids** : `three` ajoute plus de 150 Ko compressés. La scène calcule l'éclairage par pixel, avec 16 pas par pixel pour les rayons de soleil.
- **Public visé** : surtout des téléphones d'entrée de gamme sur données mobiles.

Les cartes gardent la même idée : six cadres de trois photos : coiffures homme, coiffures femme, ongles, visage, soins du visage et épilation, massage (la partie Vêtements est retirée du site pour l'instant). Leurs liens sont en HTML simple. Une version 3D pour grand écran pourra être ajoutée plus tard, chargée à la demande, si la licence le permet.

## Bibliothèques

| Bibliothèque | Licence |
| --- | --- |
| Next.js, React | MIT |
| Tailwind CSS, tw-animate-css | MIT |
| shadcn/ui (composants copiés dans `src/components/ui`), `shadcn`, `cn` | MIT |
| Radix UI (`radix-ui`) | MIT |
| Lucide (`lucide-react`) | ISC |
| class-variance-authority | Apache-2.0 |
| Plus Jakarta Sans (Google Fonts) | SIL Open Font License 1.1 |

## Photos des modèles d'ongles

Photos téléchargées sur Unsplash, sous la [licence Unsplash](https://unsplash.com/license) (usage gratuit, y compris commercial ; crédit affiché sur chaque photo). Réduites à 900 px, métadonnées retirées, dans `public/ongles/`. Liste dans `src/data/photos-ongles.json`.

| Modèle | Auteur·rice | Lien |
| --- | --- | --- |
| `blanc-lait-coeurs` | Ari Kurniawan | https://unsplash.com/photos/qVZNmigGmFE |
| `bleu-nuit-et-or` | Ari Kurniawan | https://unsplash.com/photos/v9agFscJCIE |
| `abstrait-multicolore` | Budka Damdinsuren | https://unsplash.com/photos/jRXxNpA6d_k |
| `champagne-chrome` | Caroline Badran | https://unsplash.com/photos/xIpKfkVR334 |
| `nude-naturel` | Chelson Tamares | https://unsplash.com/photos/vtQHwU4F13s |
| `chrome-rose-argent` | De Aura | https://unsplash.com/photos/4aEkXAhkAVQ |
| `degrade-rouge-lignes` | De Aura | https://unsplash.com/photos/NtDhTLXEonc |
| `love-rouge` | Designecologist | https://unsplash.com/photos/r-Ej0NQmFlQ |
| `lilas-graphique` | Elena Russu | https://unsplash.com/photos/mZ1a9sFyFpA |
| `mauve-feuille-argent` | Julee Juu | https://unsplash.com/photos/jDuY6Zk7EYk |
| `pastels-glaces` | jung07011 | https://unsplash.com/photos/-4T7M75CLU4 |
| `french-bleu-chrome` | Margarita Yutsaytis | https://unsplash.com/photos/olHWqqK7OVw |
| `french-violet-paillettes` | Margarita Yutsaytis | https://unsplash.com/photos/v3-AHQ63Wws |
| `rouge-classique` | Photo Koala | https://unsplash.com/photos/EXVM7w4b_lo |
| `hiver-arbres-flocons` | Zain Ali | https://unsplash.com/photos/zZ6Y78ANoEI |

## Photos des modèles de maquillage, sourcils et cils

Photos téléchargées avec l'API de Pixabay (`scripts/photos-pixabay.mjs`), sous la [licence Pixabay](https://pixabay.com/service/license-summary/) : usage gratuit, y compris commercial, crédit non obligatoire (affiché quand même). Interdit : montrer une personne de façon dégradante ou laisser croire qu'elle recommande Mostyle. Images générées par ordinateur écartées (mot-clé « ai generated »). Recadrées en 900 × 1125 px, métadonnées retirées, dans `public/beaute/`. Liste dans `src/data/photos-beaute.json`.

| Modèle | Auteur·rice | Lien |
| --- | --- | --- |
| `maquillage/naturel-lumineux` | tressalchemy | https://pixabay.com/photos/woman-dreadlocks-african-print-10263605/ |
| `maquillage/levres-rouges` | Gromovataya | https://pixabay.com/photos/portrait-woman-people-fashion-3220832/ |
| `maquillage/smoky-eyes` | Gromovataya | https://pixabay.com/photos/woman-portrait-bust-model-face-3220835/ |
| `maquillage/regard-dore` | (compte sans nom) | https://pixabay.com/photos/model-woman-portrait-fashion-2498663/ |
| `maquillage/eye-liner-graphique` | Krazikofi | https://pixabay.com/photos/woman-makeup-fashion-girl-portrait-8492233/ |
| `maquillage/mariee` | Awala | https://pixabay.com/photos/bride-woman-5521283/ |
| `maquillage/couleurs-vives` | ParkerPhotographic | https://pixabay.com/photos/woman-portrait-fashion-pink-model-8277925/ |
| `maquillage/levres-prune` | Starkvisuals | https://pixabay.com/photos/beauty-makeup-woman-face-hairstyle-2537562/ |
| `sourcils/microblading-poil-a-poil` | nguyenvietha255 | https://pixabay.com/photos/spray-embroidery-beauty-america-3853043/ |
| `sourcils/sourcils-poudres` | whitedaemon | https://pixabay.com/photos/girl-beauty-portrait-model-2771001/ |
| `sourcils/sourcils-epais-naturels` | Bessi | https://pixabay.com/photos/woman-veil-hijab-headscarf-eyes-1692849/ |
| `sourcils/sourcils-arques` | cojul | https://pixabay.com/photos/beauty-eyes-salon-eyebrows-876852/ |
| `sourcils/sourcils-teintes` | Engin_Akyurt | https://pixabay.com/photos/make-up-eyelash-eyebrow-headlight-4541782/ |
| `sourcils/sourcils-restructures` | office469 | https://pixabay.com/photos/treatment-ease-woman-massage-3106609/ |
| `cils/cil-a-cil-naturel` | agustino | https://pixabay.com/photos/estetica-beauty-salon-eyebrows-tab-2901113/ |
| `cils/volume-russe` | anurajsl | https://pixabay.com/photos/eye-face-portrait-woman-girl-4702141/ |
| `cils/effet-mascara` | PublicDomainPictures | https://pixabay.com/photos/woman-beauty-eyelashes-eye-makeup-2315/ |
| `cils/rehaussement` | katjarina | https://pixabay.com/photos/eyelashes-renewal-eyes-2826347/ |
| `cils/volume-intense` | Olichel | https://pixabay.com/photos/lady-young-woman-close-up-eyes-912378/ |
| `soins/masque-visage` | bridgesward | https://pixabay.com/photos/face-mask-skin-skin-care-woman-2578428/ |
| `soins/soin-visage-salon` | OlyaLole | https://pixabay.com/photos/spa-woman-facial-beauty-salon-4481538/ |
| `soins/massage-visage` | guvo59 | https://pixabay.com/photos/woman-young-massage-head-massage-3688233/ |
| `soins/epilation-sourcils` | office469 | https://pixabay.com/photos/treatment-ease-woman-massage-3106609/ |
| `soins/epilation-cire` | Milotze | https://pixabay.com/photos/sugar-paste-beauty-hair-removal-936814/ |
| `soins/massage-pierres` | SocialButterflyMMG | https://pixabay.com/photos/stones-spa-massage-relax-salon-3184610/ |
| `soins/massage-dos` | Engin_Akyurt | https://pixabay.com/photos/massage-spa-relaxation-treatment-7452918/ |
| `soins/massage-epaules` | guvo59 | https://pixabay.com/photos/woman-young-massage-hands-spa-3701712/ |
| `soins/pedicure` | nosheep | https://pixabay.com/photos/foot-pedicure-spa-woman-feet-1885546/ |

## Quartiers (OpenStreetMap)

Les positions des quartiers de Douala et de Yaoundé (`src/data/quartiers.ts`) ont été relevées une seule fois, le 22 décembre 2026, avec le service de recherche Nominatim d'OpenStreetMap.
Données © les contributeurs d'OpenStreetMap, sous licence ODbL (https://www.openstreetmap.org/copyright). La mention est gardée en tête du fichier.
Avant l'ouverture au public, ajouter « © OpenStreetMap » dans les mentions légales.

