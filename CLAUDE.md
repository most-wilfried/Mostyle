# CLAUDE.md — Mostyle

Lire aussi [AGENTS.md](AGENTS.md) : règles de Next.js pour les agents (version installée, documentation dans `node_modules/next/dist/docs/`).

Consignes de travail pour Claude Code sur ce dépôt. La référence fonctionnelle est [docs/cadrage.md](docs/cadrage.md) ; l'ordre des travaux est dans [ROADMAP.md](ROADMAP.md).

## Le projet

Mostyle est une application web installable (PWA), lancée d'abord au Cameroun. On essaie une coiffure sur sa photo grâce à l'IA, puis on réserve un professionnel de la beauté (coiffure, barbier, manucure, esthétique), en salon ou à domicile. Public mixte : hommes et femmes.

## Langue

- Interface, textes, commits, issues et pull requests : **français**.
- Prévoir dès le départ l'anglais (deuxième langue officielle du Cameroun) : aucun texte d'interface écrit en dur, tout passe par des fichiers de traduction.
- Noms de variables, fonctions et fichiers : anglais.

## Technologies

| Partie | Choix |
|---|---|
| Interface | Next.js (App Router), React, TypeScript strict, Tailwind CSS, composants 21st.dev |
| Serveur | Next.js sur Node.js, TypeScript |
| Tâches longues | Petit programme séparé en TypeScript (génération d'images, relances) |
| Chat | Socket.IO |
| Base de données | PostgreSQL + PostGIS |
| Carte | Leaflet + OpenStreetMap |
| Paiement | Agrégateur (Notch Pay ou MeSomb) pour MTN MoMo et Orange Money |
| Identité | Didit ou Smile ID |
| Hébergement | Docker sur VPS (OVHcloud en production, Oracle Free pour les tests) |

Ne pas ajouter de dépendance lourde sans le justifier dans la pull request.

## Style visuel

Doux, clair, agréable ; ni couleurs trop foncées ni criardes. Palette retenue : **2. Bleu pastel, rose et menthe**, la plus légère et la plus fraîche des trois.

| Rôle | Couleur | Jeton |
|---|---|---|
| Boutons (action principale) | `#B4D4EC` bleu clair | `primary` |
| Fonds et surfaces | `#E1F0F9` bleu pastel | `sky` |
| Touches | `#F7D3D9` rose tendre | `rose` |
| Touches | `#D9EFE5` menthe | `mint` |
| Texte, y compris sur les boutons | `#1E3A5F` bleu nuit | `ink` |

Le blanc et le bleu dominent ; rose et menthe restent des touches, présentes sur toutes les pages. Définir ces couleurs une seule fois comme jetons de thème Tailwind, jamais en valeur brute dans les composants.

**Contraste (WCAG AA, 4,5:1 minimum pour le texte) :** les quatre couleurs de la palette sont trop claires pour porter du texte blanc (blanc sur `#B4D4EC` = 1,55:1). Le texte des boutons et des pages est toujours en `ink` `#1E3A5F` (7,4:1 sur `#B4D4EC`, 9,9:1 sur `#E1F0F9`). Les bords de champs et les icônes seules doivent aussi rester visibles (3:1) : utiliser une nuance plus soutenue du bleu pour eux.

## Règles de qualité

- **Mobile d'abord.** Tester à 360, 390, 768, 1024 et 1440 px.
- **Aucun bouton mort.** Chaque bouton ou lien mène quelque part ou affiche un message clair (« bientôt disponible », envoi simulé, etc.).
- **Téléphones d'entrée de gamme et données mobiles.** Images légères et redimensionnées, animations avec mesure, pas de bibliothèque lourde pour un détail.
- **Accessibilité.** HTML sémantique, libellés de formulaires, focus visible, textes alternatifs, navigation au clavier.
- Avant chaque pull request : lint, vérification des types et compilation sans erreur.
- Composants 21st.dev : vérifier la licence indiquée sur chaque page avant de l'intégrer.

## Phase 1 : interfaces seulement

Pendant la phase 1 (étapes 0 à 13), toutes les pages utilisent des **données d'exemple**. Pas de base de données, pas d'IA réelle, pas de paiement. Les actions sont simulées mais visibles.

## Sécurité et données

- Aucun secret dans le dépôt : clés dans `.env*` (ignorés par Git), un `.env.example` sans valeur réelle.
- Les clés des services d'IA, de paiement et d'identité restent côté serveur, jamais dans le navigateur.
- Chaque image d'essai porte la mention qu'il s'agit d'une simulation.
- Séparer strictement l'essai de coiffure (photo supprimée rapidement sauf choix contraire) et la vérification d'identité (données biométriques, consentement séparé, traitées par le prestataire).
- Aucune photo du catalogue reprise de Google, Instagram ou Pinterest.
- Le badge « identité vérifiée » ne doit pas suggérer une compétence certifiée.

## Façon de travailler

- Une seule étape du ROADMAP en cours à la fois, suivie dans une issue GitHub.
- Une branche par étape (`feat/...`, `fix/...`), de petits commits, une pull request reliée à l'issue.
- Ne jamais fusionner une pull request sans l'accord explicite du propriétaire du projet.
- Annoncer les éléments à construire avant de commencer une étape.
- Terminer chaque étape par un compte rendu court : ce qui est fait, ce qu'il faut vérifier, ce qui reste à décider.
- Ne pas inventer de fonction absente de `docs/cadrage.md` : la proposer à part.
- La fiche de cadrage ne change que si le projet lui-même change.
