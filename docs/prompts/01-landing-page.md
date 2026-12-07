# Prompt 1 : construire la landing page

Tu vas construire la page d'accueil publique de Most Beauty. Elle doit être professionnelle, douce, attrayante et parfaite sur téléphone.

## Avant de coder

1. Lis `CLAUDE.md`, `ROADMAP.md`, puis les fichiers de `docs/`.
2. Vérifie l'état du dépôt et du projet. Si les étapes 0 et 1 du ROADMAP ne sont pas terminées, dis-le et propose de les faire d'abord.
3. Vérifie que Next.js, TypeScript, Tailwind CSS et shadcn/ui sont en place. Le dossier des composants d'interface est `components/ui`, ou `src/components/ui` si le projet utilise `src`. S'il manque, configure shadcn/ui avec sa commande officielle.
4. Lis les deux composants de `docs/composants-21st/`. Ce sont des sources à adapter, pas à coller telles quelles.
5. Présente-moi un plan court : sections, composants, dépendances et ordre des commits. Attends mon accord.

Travaille sur la branche `feat/accueil`, reliée à l'issue de l'étape 2.

## Utiliser les deux composants 21st.dev

La licence de chaque composant se lit sur sa page 21st.dev. Demande-moi les liens si tu ne peux pas la vérifier, et note le résultat dans `docs/licences.md`. N'intègre pas un composant dont la licence interdit notre usage.

### `shader-animation` : l'ouverture avec le logo

Sers-t'en pour l'animation d'ouverture, en le transformant :

- remplace le fond noir et les lumières vives par le fond clair, le bleu, le rose et la pêche du thème ;
- remplace `any` par de vrais types ;
- limite la densité de pixels à 1,5, arrête l'animation quand elle n'est plus visible et libère toutes les ressources ;
- charge `three` à la demande, uniquement si l'ouverture doit s'afficher.

### `concrete-hall-showroom` : la galerie des univers

Garde l'idée d'une visite qui mène à trois cadres : **Homme**, **Femme** et **Vêtements**. Place-la dans la section Univers, pas en haut de page.

L'original a plusieurs problèmes à corriger :

- couleurs grises et sombres : passe à des murs clairs, une lumière douce et les couleurs du thème ;
- effet de page brûlée : remplace-le par un fondu doux ;
- nom, textes, menu et images de son auteur : retire-les tous, et n'appelle aucune image sur son site ;
- zone de défilement interne de sept écrans : utilise le défilement normal de la page, sur trois écrans au maximum, sans bloquer l'utilisateur ;
- polices chargées à part : utilise celle du projet ;
- titre `h1` interne : il ne doit y avoir qu'un seul `h1` sur la page.

Affiche la version 3D seulement sur un grand écran, quand WebGL fonctionne et que les animations ne sont pas réduites. Charge-la à l'approche de la section. Dans tous les autres cas, affiche trois belles cartes. Les liens vers les trois univers existent toujours en HTML, sans dépendre de la 3D.

Si la version 3D ralentit nettement la page, garde les cartes et explique-moi pourquoi.

## L'ouverture avec le logo

- Crée un composant `Logo` provisoire et sobre, facile à remplacer partout plus tard.
- Enchaînement : fond clair animé, apparition du logo, puis fondu vers la page.
- Durée totale : 2 secondes au maximum, une seule fois par session.
- Ajoute un bouton « Passer », accessible au clavier.
- Si les animations sont réduites, passe directement à la page.
- Sans WebGL, utilise un simple fondu CSS.
- La page est déjà présente derrière l'ouverture. Une erreur JavaScript ne doit jamais laisser un écran bloqué.

## Les sections, dans cet ordre

### 1. En-tête
- Logo, Accueil, Coiffures, Univers, Professionnels, Comment ça marche.
- Boutons **Connexion** et **Inscription** bien visibles.
- L'en-tête reste accessible au défilement. Sur téléphone : logo, Inscription et bouton de menu. Le menu contient aussi Connexion.

### 2. Première section
- Titre : « Voyez la coiffure sur vous avant de la faire ».
- Texte court : « Essayez un modèle, puis trouvez la personne qui sait le réaliser. »
- Recherche d'une coiffure, bouton « Essayer une coiffure » et lien « Voir les professionnels ».
- Visuel avant/après. Le titre et l'action principale sont visibles sans défiler sur un téléphone courant.

### 3. Essai rapide, sans compte
- La personne choisit un portrait d'exemple, puis l'une des quatre coiffures proposées.
- Un curseur compare l'avant et l'après, à partir d'images ou d'illustrations préparées.
- Indique clairement « Démonstration » et « Simulation ».
- Un bouton « Essayer avec ma photo » ouvre une page `/essai` qui explique que cette fonction arrive bientôt. Ne demande pas encore de photo.

### 4. Coiffures à découvrir
- Cartes avec image, nom, univers, durée et prix indicatif de la main-d'œuvre.
- Filtres **Toutes**, **Homme**, **Femme**.
- Grille sur ordinateur ; défilement horizontal fluide sur téléphone, avec une partie de la carte suivante visible.
- Au moins quatre coiffures par univers. La recherche de la première section filtre ces cartes et y conduit.
- Chaque carte mène à une fiche simple `/coiffures/[slug]`.

### 5. Univers
- **Coiffures homme**, **Coiffures femme** et **Vêtements**, avec la galerie ou les cartes.
- Homme et Femme ouvrent le catalogue déjà filtré.
- Vêtements porte la mention « Bientôt » et présente quelques exemples, sans faux essai.
- Mélange le bleu et le rose dans les deux univers.

### 6. Comment ça marche
- Trois étapes : choisir, essayer, réserver.

### 7. Professionnels
- Trois à six profils d'exemple : coiffure, barbier, manucure.
- Travaux, quartier, main-d'œuvre en FCFA et badge « Prix fixe » ou « Discutable ».
- Lien vers une page simple `/professionnels`.

### 8. Vous êtes professionnel ?
- Avantages concrets : montrer ses travaux, fixer ses prix, recevoir des demandes.
- Bouton vers `/inscription?role=professionnel`.

### 9. Questions fréquentes
- Cinq questions : prix, simulation, photos personnelles, rendez-vous, prestations à domicile.
- N'annonce pas comme disponible une fonction qui ne l'est pas.

### 10. Pied de page
- Logo et phrase courte.
- Découvrir : Accueil, Coiffures, Univers, Professionnels.
- Aide : Comment ça marche, Questions fréquentes, Contact.
- Professionnels : Inscription professionnel.
- Informations : Confidentialité, Conditions d'utilisation, Mentions légales.
- Réseaux sociaux seulement quand les vrais comptes existent.

## Pages reliées

Crée des versions simples et propres de `/connexion`, `/inscription`, `/coiffures`, `/coiffures/[slug]`, `/professionnels`, `/essai`, `/contact`, `/confidentialite`, `/conditions` et `/mentions-legales`.

Les formulaires vérifient les champs, mais n'enregistrent rien et le disent. Les pages légales portent la mention « À compléter ». Aucun lien ne mène à une erreur 404.

## Préparer les futures restrictions

Pour l'instant, tout ce qui est visible reste accessible sans compte. Prépare un seul fichier typé qui liste les actions et leur règle d'accès :

- libres : parcourir, rechercher, utiliser la démonstration ;
- avec compte plus tard : essayer avec sa photo, enregistrer, demander une prestation, écrire dans le chat.

N'active aucun blocage maintenant. Ce fichier servira plus tard à l'affichage ; les vraies vérifications se feront aussi côté serveur.

## Images et textes

- Utilise d'abord des illustrations originales ou des images dont la licence autorise notre usage.
- N'invente pas d'adresse d'image. Vérifie que chaque image existe et correspond vraiment à la coiffure nommée.
- Représente des cheveux crépus, frisés, tressés et coupés court, avec différentes couleurs de peau.
- Note la source, l'auteur et la licence de chaque image dans `docs/images.md`.
- N'invente ni témoignage, ni nombre d'utilisateurs, ni partenaire. Signale discrètement les profils et prix d'exemple.
- Place les données d'exemple dans des fichiers séparés, pas dans les composants.

## Qualité attendue

- Conception mobile d'abord. Contrôle visuel à 360, 390, 768, 1024 et 1440 px, sans débordement.
- Couleurs du thème uniquement. Le blanc et le bleu dominent ; le rose et la pêche restent des touches.
- Boutons d'au moins 44 px, contraste suffisant, clavier, focus visible et textes alternatifs.
- Animations courtes. Aucun texte important ne dépend d'une animation pour apparaître.
- Composants serveur par défaut, composants client seulement quand c'est nécessaire.
- Images dimensionnées et chargées à la demande. Objectif Lighthouse mobile : 90 en accessibilité et 80 en performance. Donne les vrais résultats.
- Titre, description et image de partage pour les réseaux sociaux.

## Ordre de travail

Fais un commit après chaque élément vérifié : en-tête et pied de page, première section, coiffures, univers en cartes, essai rapide, étapes et professionnels, questions fréquentes, pages reliées, ouverture avec le logo, galerie 3D, corrections finales.

Pousse la branche, ouvre une pull request et donne-moi :

- l'adresse locale et la commande pour voir le site ;
- des captures sur téléphone et ordinateur, si tu disposes d'un navigateur ;
- les résultats du lint, des types et de la compilation ;
- la liste de ce que je dois vérifier ;
- ce qui est encore simulé ou à remplacer.

Ne fusionne pas et ne commence pas la base de données avant mon accord.
