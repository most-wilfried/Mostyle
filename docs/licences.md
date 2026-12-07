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

Les cartes gardent la même idée : trois cadres, **Homme**, **Femme** et **Vêtements**. Leurs liens sont en HTML simple. Une version 3D pour grand écran pourra être ajoutée plus tard, chargée à la demande, si la licence le permet.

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
