# Images du site

Dernière mise à jour : 7 décembre 2026.

Le site n'utilise **aucune photo** pour le moment. La banque de photos sous licence n'est pas encore réunie (voir ROADMAP, « En parallèle de la phase 1 »).

| Image | Fichier | Source | Auteur | Licence |
| --- | --- | --- | --- | --- |
| Logo Mostyle (version homme et femme, 7 décembre 2026) | `assets/brand/logo-original.png`, versions web dans `src/assets/brand/`, `public/icons/` et `src/app/` | Fourni par le porteur du projet | Porteur du projet | Propriété du projet |
| Portraits et coiffures illustrés | `src/components/illustrations/portrait.tsx` (SVG dessiné en code) | Créés pour Mostyle | Projet Mostyle | Propriété du projet |
| Vêtements illustrés | `src/components/illustrations/vetement.tsx` (SVG dessiné en code) | Créés pour Mostyle | Projet Mostyle | Propriété du projet |
| Image de partage | `src/app/opengraph-image.png` | Générée à partir du logo | Projet Mostyle | Propriété du projet |

Les portraits représentent six teintes de peau, de très foncée à très claire. Les cheveux sont noirs, bruns, acajou, châtains, blonds ou roux. Les 40 coiffures du catalogue couvrent tous les types de cheveux : crépus, frisés, bouclés, ondulés et lisses.

## Photos libres de droits (Pexels)

Les photos viennent de l'**API officielle de Pexels**. Script : `scripts/photos-pexels.mjs`.

- **Licence Pexels** : usage commercial gratuit, attribution non obligatoire. Le crédit (auteur · Pexels) est tout de même affiché sur chaque photo.
- **Interdits** : montrer une personne identifiable de façon dégradante, ou laisser croire qu'elle recommande Mostyle. Aucune photo Pexels n'est utilisée comme « avant/après » ni comme profil de professionnel.
- **Pas d'autorisation des modèles** : avant l'ouverture au public, remplacer progressivement ces photos par celles de professionnels partenaires, avec l'accord écrit des personnes photographiées.
- **Vérification** : chaque photo est regardée avant d'être retenue, pour s'assurer qu'elle montre bien la coiffure nommée.
- **Fichiers** : `public/coiffures/<coiffure>.jpg` (900 px). Les crédits sont dans `src/data/photos-coiffures.json`.

| Coiffure | Fichier | Auteur | Lien | Licence |
| --- | --- | --- | --- | --- |
| _Aucune photo retenue pour l'instant_ | | | | |

## Règles pour les futures photos

- Images sous licence permettant un usage commercial, ou photos fournies par les professionnels avec l'accord écrit des personnes photographiées.
- Aucune photo reprise de Google, Instagram ou Pinterest.
- Pour chaque photo, noter ici : fichier, coiffure montrée, source, auteur, licence et accord.
