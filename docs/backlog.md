# Backlog de Mostyle

Dernière mise à jour : 8 décembre 2026 (version v0.1.0, portfolio, envoi en avion en papier, code de vérification). Sources : [ROADMAP.md](../ROADMAP.md), [docs/cadrage.md](cadrage.md), [CLAUDE.md](../CLAUDE.md) et les demandes faites en cours de projet.

## Comment le lire

- **Jalons** : Interfaces (phase 1), Fonctionnement (phase 2), Ouverture au public (phase 3), Suite (domicile et dressing).
- **Une issue principale par étape**, puis une issue par élément réalisable séparément. Le champ **Parent** relie un élément à son étape.
- **Identifiants** (`P1-05.2`) : ils servent à écrire les dépendances avant que GitHub donne les vrais numéros. La publication les remplacera par `#numéro`.
- **Priorité** : haute, moyenne, basse. **Taille** : S (moins d'une journée), M (2 à 3 jours), L (une semaine ou plus).
- **État** : à faire, en cours, à vérifier (livré, en attente de votre validation) ou terminé (livré et fusionné). Les issues terminées sont fermées, pour garder l'historique.
- Critères communs à toutes les pages, sans être répétés : mobile d'abord (360 à 1440 px), aucun défilement horizontal, aucun bouton mort, zones tactiles de 44 px, contraste de 4,5:1, navigation au clavier, textes en français et en anglais, modes clair et sombre.

## Étiquettes

| Étiquette | Sens |
| --- | --- |
| `étape` | Issue principale d'une étape |
| `page` | Page ou écran |
| `fonctionnalité` | Comportement, logique |
| `technique` | Installation, configuration, outillage |
| `design` | Style, composants visuels |
| `contenu` | Images, textes, données |
| `juridique` | Loi, licences, conditions |
| `sécurité` | Données personnelles, protection |
| `parallèle` | Travail mené en parallèle du développement |
| `proposé` | Proposition absente des documents d'origine |
| `priorité : haute` / `moyenne` / `basse` | Priorité |
| `taille : S` / `M` / `L` | Taille |

---

## Jalon : Interfaces (phase 1)

Toutes les pages avec des données d'exemple, puis la base locale et les premiers comptes.

### P1-00 · Étape 0 : Préparation du projet
- **Type** : étape
- **Priorité** : haute
- **Taille** : S
- **État** : terminé
- **Étiquettes** : étape, technique
- **Dépend de** : —

Tâche technique.

**Tâches**
- [x] P1-00.1 Créer le projet Next.js
- [x] P1-00.2 Vérifier `.gitignore` et écrire le README
- [x] P1-00.3 Premier commit et premier push

**Critères d'acceptation**
- Le projet démarre avec `npm run dev`.
- Lint, types et build passent.

### P1-00.1 · Créer le projet Next.js avec TypeScript strict et Tailwind
- **Parent** : P1-00
- **Priorité** : haute
- **Taille** : S
- **État** : terminé
- **Étiquettes** : technique
- **Dépend de** : —

Tâche technique.

**Tâches**
- [x] Next.js (App Router), TypeScript strict, Tailwind CSS, ESLint
- [x] Ne pas écraser `CLAUDE.md` ni `ROADMAP.md`

**Critères d'acceptation**
- `npm run build` réussit.

### P1-00.2 · Vérifier `.gitignore` et écrire un README court
- **Parent** : P1-00
- **Priorité** : haute
- **Taille** : S
- **État** : terminé
- **Étiquettes** : technique, sécurité
- **Dépend de** : P1-00.1

Tâche technique.

**Tâches**
- [x] Exclure `.env*` (sauf `.env.example`), `node_modules`, `.next`
- [x] README en français : lancement, documents, état

**Critères d'acceptation**
- Aucun fichier secret n'est suivi par Git.

### P1-00.3 · Premier commit et premier push
- **Parent** : P1-00
- **Priorité** : haute
- **Taille** : S
- **État** : terminé
- **Étiquettes** : technique
- **Dépend de** : P1-00.2

Tâche technique.

**Tâches**
- [x] Commit initial, push de `main`

**Critères d'acceptation**
- Le dépôt GitHub contient le projet.

### P1-01 · Étape 1 : Base visuelle
- **Type** : étape
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : étape, design
- **Dépend de** : P1-00

**User story** : En tant que visiteur, je veux un site doux, clair et cohérent sur toutes les pages, afin de m'y sentir bien et de le trouver professionnel.

**Tâches**
- [x] P1-01.1 Thème : couleurs, police, tailles
- [x] P1-01.2 Boutons, champs, cartes, badges
- [x] P1-01.3 En-tête, menu mobile, pied de page

**Critères d'acceptation**
- Toutes les couleurs viennent du thème, aucune n'est écrite en dur.
- Chaque élément est propre sur téléphone et sur ordinateur.

### P1-01.1 · Thème : palette, Plus Jakarta Sans, tailles et arrondis
- **Parent** : P1-01
- **Priorité** : haute
- **Taille** : S
- **État** : terminé
- **Étiquettes** : design
- **Dépend de** : P1-00

**User story** : En tant que visiteur, je veux des couleurs douces et lisibles, afin de lire confortablement.

**Tâches**
- [x] Palette bleu pastel, rose et menthe en variables de thème
- [x] Titres de 34 à 56 px, texte de 16 px, rien sous 13 px, arrondis de 20 px

**Critères d'acceptation**
- Contraste du texte d'au moins 4,5:1.

### P1-01.2 · Composants : boutons, champs, cartes, badges
- **Parent** : P1-01
- **Priorité** : haute
- **Taille** : S
- **État** : terminé
- **Étiquettes** : design
- **Dépend de** : P1-01.1

**User story** : En tant que visiteur, je veux des boutons et des formulaires faciles à toucher, afin d'utiliser le site au doigt.

**Tâches**
- [x] shadcn/ui : boutons de 44 px, champs, cartes
- [x] Badges : Prix fixe, Discutable, Simulation, Bientôt, Exemple

**Critères d'acceptation**
- Focus visible au clavier sur chaque élément.

### P1-01.3 · En-tête, menu mobile et pied de page
- **Parent** : P1-01
- **Priorité** : haute
- **Taille** : S
- **État** : terminé
- **Étiquettes** : design, page
- **Dépend de** : P1-01.2

**User story** : En tant que visiteur, je veux trouver la navigation partout, afin de passer d'une partie du site à l'autre.

**Tâches**
- [x] En-tête fixe, Connexion et Inscription visibles
- [x] Menu mobile, pied de page en quatre colonnes

**Critères d'acceptation**
- Sur téléphone : logo, Inscription et bouton de menu, sans débordement à 360 px.

### P1-02 · Étape 2 : Page d'accueil
- **Type** : étape
- **Priorité** : haute
- **Taille** : L
- **État** : terminé
- **Étiquettes** : étape, page
- **Dépend de** : P1-01

**User story** : En tant que visiteur, je veux comprendre en quelques secondes ce que fait Mostyle et l'essayer sans compte, afin d'avoir envie d'aller plus loin.

**Tâches**
- [x] P1-02.1 Première section et recherche
- [x] P1-02.2 Coiffures à découvrir
- [x] P1-02.3 Univers Homme, Femme et Vêtements
- [x] P1-02.4 Essai rapide sans compte
- [x] P1-02.5 Étapes, professionnels, espace pro, questions fréquentes
- [x] P1-02.6 Pages reliées
- [x] P1-02.7 Ouverture avec le logo
- [x] P1-02.8 Mode sombre et choix de la langue
- [ ] P1-02.9 Galerie 3D sur grand écran (reportée)
- [ ] P1-02.10 Validation de la page d'accueil

**Critères d'acceptation**
- Lighthouse mobile : 90 en accessibilité, 80 en performance.
- Aucun lien ne mène à une erreur 404.

### P1-02.1 · Première section, recherche et avant/après
- **Parent** : P1-02
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : page
- **Dépend de** : P1-01

**User story** : En tant que visiteur, je veux chercher une coiffure dès l'arrivée, afin d'aller droit à ce qui m'intéresse.

**Tâches**
- [x] Titre, texte, recherche, « Essayer une coiffure », « Voir les professionnels »
- [x] Visuel avant/après avec curseur

**Critères d'acceptation**
- Le titre et l'action principale sont visibles sans défiler sur un téléphone courant.
- La recherche filtre les coiffures de la page et y conduit.

### P1-02.2 · Coiffures à découvrir, avec filtres
- **Parent** : P1-02
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : page
- **Dépend de** : P1-02.1

**User story** : En tant que visiteur, je veux parcourir des coiffures homme et femme, afin de trouver des idées.

**Tâches**
- [x] Cartes : image, nom, univers, durée, prix indicatif
- [x] Filtres Toutes, Homme, Femme ; grille sur ordinateur, défilement sur téléphone

**Critères d'acceptation**
- Au moins quatre coiffures par univers, chacune mène à sa fiche.

### P1-02.3 · Univers Homme, Femme et Vêtements (bientôt)
- **Parent** : P1-02
- **Priorité** : moyenne
- **Taille** : S
- **État** : terminé
- **Étiquettes** : page
- **Dépend de** : P1-02.2

**User story** : En tant que visiteur, je veux entrer par l'univers qui me concerne, afin de voir des modèles adaptés.

**Tâches**
- [x] Trois cartes ; Homme et Femme ouvrent le catalogue filtré
- [x] Vêtements marqué « Bientôt », sans faux essai

**Critères d'acceptation**
- Bleu et rose mélangés dans les deux univers.

### P1-02.4 · Essai rapide sans compte (démonstration)
- **Parent** : P1-02
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : page, fonctionnalité
- **Dépend de** : P1-02.1

**User story** : En tant que visiteur, je veux voir comment marche l'essai sans donner ma photo, afin de juger l'intérêt du service.

**Tâches**
- [x] Trois portraits d'exemple, quatre coiffures chacun, curseur avant/après
- [x] Mentions « Démonstration » et « Simulation », bouton vers `/essai`

**Critères d'acceptation**
- Le curseur fonctionne au doigt, à la souris et au clavier.
- Aucune photo n'est demandée.

### P1-02.5 · Étapes, professionnels, espace pro et questions fréquentes
- **Parent** : P1-02
- **Priorité** : moyenne
- **Taille** : M
- **État** : terminé
- **Étiquettes** : page
- **Dépend de** : P1-02.1

**User story** : En tant que visiteur, je veux savoir comment ça marche et qui sont les professionnels, afin d'avoir confiance.

**Tâches**
- [x] Trois étapes : choisir, essayer, réserver
- [x] Six profils d'exemple avec prix et badge Prix fixe ou Discutable
- [x] Bloc « Vous êtes professionnel ? », cinq questions fréquentes

**Critères d'acceptation**
- Profils et prix signalés comme exemples.
- Aucune fonction annoncée comme disponible si elle ne l'est pas.

### P1-02.6 · Pages reliées en version simple
- **Parent** : P1-02
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : page
- **Dépend de** : P1-02.1

**User story** : En tant que visiteur, je veux que chaque lien mène à une vraie page, afin de ne jamais tomber sur une erreur.

**Tâches**
- [x] Coiffures, fiche coiffure, professionnels, essai, vêtements, connexion, inscription, contact
- [x] Pages légales « À compléter », page 404

**Critères d'acceptation**
- Les formulaires vérifient les champs, n'enregistrent rien et le disent.

### P1-02.7 · Ouverture avec le logo
- **Parent** : P1-02
- **Priorité** : basse
- **Taille** : S
- **État** : terminé
- **Étiquettes** : design
- **Dépend de** : P1-02.1

**User story** : En tant que visiteur, je veux une arrivée soignée mais courte, afin de reconnaître la marque sans attendre.

**Tâches**
- [x] Fond animé, logo, fondu ; une fois par session ; bouton « Passer »

**Critères d'acceptation**
- 2 secondes au maximum ; sautée si les animations sont réduites ; jamais d'écran bloqué.

### P1-02.8 · Mode sombre et choix de la langue
- **Parent** : P1-02
- **Priorité** : moyenne
- **Taille** : M
- **État** : terminé
- **Étiquettes** : fonctionnalité, design
- **Dépend de** : P1-02.6

**User story** : En tant que visiteur, je veux lire le site en anglais ou en français, en mode clair ou sombre, afin de l'utiliser comme je préfère.

**Tâches**
- [x] Thème sombre, bouton, réglage de l'appareil par défaut
- [x] Français sans préfixe, anglais sous `/en`, choix mémorisé

**Critères d'acceptation**
- Pas de flash au chargement ; la même page s'ouvre dans l'autre langue.

### P1-02.9 · Galerie 3D des univers sur grand écran
- **Parent** : P1-02
- **Priorité** : basse
- **Taille** : M
- **État** : à faire
- **Étiquettes** : design
- **Dépend de** : P1-02.3

**User story** : En tant que visiteur sur ordinateur, je veux une visite animée vers les trois univers, afin de découvrir le site de façon marquante.

**Tâches**
- [ ] Vérifier la licence du composant 21st.dev `concrete-hall-showroom`
- [ ] Version claire aux couleurs du thème, chargée à l'approche de la section
- [ ] Seulement sur grand écran, avec WebGL et sans animations réduites

**Critères d'acceptation**
- Les cartes HTML restent la version par défaut ; la page ne ralentit pas nettement.

### P1-02.10 · Validation de la page d'accueil
- **Parent** : P1-02
- **Priorité** : haute
- **Taille** : S
- **État** : terminé
- **Étiquettes** : page
- **Dépend de** : P1-02.1, P1-02.2, P1-02.6

**User story** : En tant que porteur du projet, je veux tester la page sur mon téléphone, afin de la valider avant de continuer.

**Tâches**
- [ ] Test sur téléphone et ordinateur, en français et en anglais
- [ ] Corrections demandées, puis fusion de la pull request

**Critères d'acceptation**
- La pull request est validée et fusionnée dans `main`.

### P1-02B · Étape 2 bis : Base locale et premiers comptes
- **Type** : étape
- **Priorité** : haute
- **Taille** : L
- **État** : terminé
- **Étiquettes** : étape, technique
- **Dépend de** : P1-02.10

**User story** : En tant que client ou professionnel, je veux créer un compte, afin de retrouver mes informations.

**Tâches**
- [ ] P1-02B.1 Vérifier PostgreSQL et créer la base locale
- [ ] P1-02B.2 Inscription, connexion et déconnexion
- [ ] P1-02B.3 Page de compte protégée

**Critères d'acceptation**
- Aucun secret dans Git ; la landing page reste accessible sans compte.

### P1-02B.1 · Vérifier PostgreSQL et créer la base locale
- **Parent** : P1-02B
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : technique, sécurité
- **Dépend de** : P1-02.10

Tâche technique (prompt `docs/prompts/02-verifier-postgresql.md`).

**Tâches**
- [ ] Vérifier sans rien modifier : PostgreSQL, Docker, port 5432, fichiers `.env`
- [ ] Utilisateur dédié sans droits d'administrateur, base `mostyle_dev`
- [ ] `.env.local`, `.env.example`, commande `npm run db:check`, `docs/base-de-donnees.md`

**Critères d'acceptation**
- `npm run db:check` affiche la version, la base et le résultat, sans secret.

### P1-02B.2 · Inscription, connexion et déconnexion
- **Parent** : P1-02B
- **Priorité** : haute
- **Taille** : L
- **État** : terminé
- **Étiquettes** : fonctionnalité, sécurité
- **Dépend de** : P1-02B.1

**User story** : En tant que visiteur, je veux m'inscrire comme client ou professionnel, afin d'utiliser les fonctions réservées.

**Tâches**
- [ ] Better Auth avec Prisma 7 et PostgreSQL (prompt `docs/prompts/03-comptes-utilisateurs.md`)
- [ ] Choix Client ou Professionnel ; le rôle administrateur ne peut jamais être choisi
- [ ] Numéro de téléphone obligatoire (format `+237…`), validé côté serveur
- [ ] Mot de passe saisi deux fois ; règles de `src/lib/mot-de-passe.ts` vérifiées aussi côté serveur
- [ ] Compte professionnel créé « inactif » : il ne devient actif qu'après la vérification d'identité (P2-10)
- [ ] Professionnel : prestations multiples, déplacement (salon, domicile, les deux), ville et quartier
- [ ] Professionnel nouvellement inscrit à l'état « À vérifier »

**Critères d'acceptation**
- Testés : inscription valide, adresse déjà utilisée, mauvais mot de passe, tentative de rôle administrateur.
- Les messages d'erreur ne révèlent pas si une adresse a un compte.

### P1-02B.3 · Page de compte protégée
- **Parent** : P1-02B
- **Priorité** : haute
- **Taille** : S
- **État** : terminé
- **Étiquettes** : page, sécurité
- **Dépend de** : P1-02B.2

**User story** : En tant qu'utilisateur connecté, je veux voir mon compte, afin de vérifier mes informations.

**Tâches**
- [ ] `/compte` protégée côté serveur : nom, adresse e-mail, type de compte
- [ ] En-tête : Mon compte et Déconnexion quand on est connecté

**Critères d'acceptation**
- Un visiteur non connecté est redirigé vers la connexion.

### P1-02C · Étape 2 ter : Toutes les prestations de beauté
- **Type** : étape
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : étape, page, contenu
- **Dépend de** : P1-02

**User story** : En tant que visiteur, je veux trouver toutes les prestations de beauté (coiffure, ongles, maquillage, sourcils, soins), afin de ne pas penser que Mostyle ne fait que la coiffure.

**Tâches**
- [ ] P1-02C.1 Liste des prestations et profils multi-services
- [ ] P1-02C.2 Accueil : section « Toutes les prestations » et types d'essai à venir
- [ ] P1-02C.3 Professionnels : salon proche ou domicile, position et demande simulée
- [ ] P1-02C.4 Inscription professionnelle : prestations multiples et déplacement
- [ ] P1-02C.5 Vêtements mis en attente

**Critères d'acceptation**
- Les onze prestations sont visibles en français et en anglais.
- Réalisé sur la branche `feat/multi-services`, en attente de validation.

### P1-02C.1 · Liste des prestations et profils multi-services
- **Parent** : P1-02C
- **Priorité** : haute
- **Taille** : S
- **État** : terminé
- **Étiquettes** : contenu
- **Dépend de** : P1-02

**User story** : En tant que porteur du projet, je veux une liste unique des prestations, afin qu'elle soit la même partout.

**Tâches**
- [ ] `src/data/services.ts` : coiffure, barbier, manucure, pédicure, pose d'ongles et nail art, maquillage, microblading et sourcils, cils, soins du visage, épilation, massage
- [ ] Profils d'exemple : plusieurs prestations, déplacement (salon, domicile, les deux), position du quartier

**Critères d'acceptation**
- Un professionnel peut proposer plusieurs prestations.

### P1-02C.2 · Accueil : section « Toutes les prestations » et types d'essai à venir
- **Parent** : P1-02C
- **Priorité** : haute
- **Taille** : S
- **État** : terminé
- **Étiquettes** : page, design
- **Dépend de** : P1-02C.1

**User story** : En tant que visiteur, je veux voir d'un coup d'œil tout ce que propose Mostyle, afin de trouver ma prestation.

**Tâches**
- [ ] Section « Toutes les prestations » : chaque carte mène aux professionnels de cette prestation
- [ ] Badges « Essai en démonstration » (coiffure, barbier) et « Essai bientôt » (ongles, maquillage, microblading)
- [ ] Page Essai : coiffure, ongles, maquillage, microblading
- [ ] Questions fréquentes : prestations et notifications

**Critères d'acceptation**
- Aucun essai n'est annoncé comme disponible s'il ne l'est pas.

### P1-02C.3 · Professionnels : salon proche ou domicile, position et demande simulée
- **Parent** : P1-02C
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : page, fonctionnalité
- **Dépend de** : P1-02C.1

**User story** : En tant que client, je veux choisir « au salon près de chez moi » ou « à domicile », afin de voir les professionnels proches qui me conviennent.

**Tâches**
- [ ] Choix du lieu : au salon, à domicile, peu importe
- [ ] « Utiliser ma position », ou choix de la ville ; tri du plus proche au plus loin
- [ ] Filtre par prestation, gardé dans l'adresse
- [ ] « Faire une demande » : message simulé qui annonce la notification WhatsApp et e-mail

**Critères d'acceptation**
- La position reste dans le navigateur : ni envoyée, ni enregistrée, et l'écran le dit.
- À domicile : seuls les professionnels qui se déplacent sont proposés.

### P1-02C.4 · Inscription professionnelle : prestations multiples et déplacement
- **Parent** : P1-02C
- **Priorité** : haute
- **Taille** : S
- **État** : terminé
- **Étiquettes** : page, fonctionnalité
- **Dépend de** : P1-02C.1

**User story** : En tant que professionnel, je veux indiquer tout ce que je fais et si je me déplace, afin d'être trouvé par les bons clients.

**Tâches**
- [ ] Téléphone (+237) pour tous
- [ ] Prestations à cocher (au moins une)
- [ ] « Où travaillez-vous ? » : au salon, à domicile, les deux
- [ ] Ville et quartier

**Critères d'acceptation**
- Le formulaire signale chaque champ manquant et reste un formulaire de démonstration jusqu'aux comptes.

### P1-02C.5 · Vêtements mis en attente
- **Parent** : P1-02C
- **Priorité** : basse
- **Taille** : S
- **État** : terminé
- **Étiquettes** : contenu
- **Dépend de** : P1-02

**User story** : En tant que visiteur, je veux savoir que le dressing n'est pas encore ouvert, afin de ne pas le chercher en vain.

**Tâches**
- [ ] Univers et page Vêtements marqués « Bientôt »

**Critères d'acceptation**
- Aucun bouton de la partie Vêtements ne laisse croire qu'elle fonctionne.

### P1-03 · Étape 3 : Catalogue des coiffures
- **Type** : étape
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : étape, page
- **Dépend de** : P1-02.10

**User story** : En tant que visiteur, je veux chercher et filtrer toutes les coiffures, afin de trouver celle qui me convient.

**Tâches**
- [ ] P1-03.1 Grille, recherche et filtres complets
- [ ] P1-03.2 Filtre par type de cheveux
- [ ] P1-03.3 État « aucun résultat » vers les suggestions

**Critères d'acceptation**
- La recherche accepte les noms locaux, français et anglais, avec ou sans accents.

### P1-03.1 · Grille, recherche et filtres complets
- **Parent** : P1-03
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : page, fonctionnalité
- **Dépend de** : P1-02.10

**User story** : En tant que visiteur, je veux filtrer par univers, durée et budget, afin de réduire la liste.

**Tâches**
- [ ] Filtres : univers, durée, fourchette de prix ; tri par nom ou prix
- [ ] Filtres gardés dans l'adresse (partageable)
- [ ] Images chargées à la demande

**Critères d'acceptation**
- Les filtres se combinent ; le nombre de résultats est annoncé aux lecteurs d'écran.

### P1-03.2 · Filtre par type de cheveux
- **Parent** : P1-03
- **Priorité** : moyenne
- **Taille** : S
- **État** : à faire
- **Étiquettes** : fonctionnalité, contenu
- **Dépend de** : P1-03.1, PAR-01.2

**User story** : En tant que visiteur, je veux voir les coiffures adaptées à mes cheveux, crépus, frisés, bouclés, ondulés ou lisses, afin de ne pas perdre de temps.

**Tâches**
- [ ] Champ « types de cheveux » sur chaque coiffure
- [ ] Filtre dans le catalogue

**Critères d'acceptation**
- Chaque type de cheveux a au moins quatre coiffures.

### P1-03.3 · État « aucun résultat » vers les suggestions
- **Parent** : P1-03
- **Priorité** : moyenne
- **Taille** : S
- **État** : terminé
- **Étiquettes** : page
- **Dépend de** : P1-03.1

**User story** : En tant que visiteur qui ne trouve rien, je veux une piste, afin de ne pas repartir les mains vides.

**Tâches**
- [ ] Message clair, bouton pour effacer les filtres, lien vers les suggestions de l'essai

**Critères d'acceptation**
- Le lien mène au parcours d'essai (P1-05).

### P1-03.4 · Catalogue étendu : modèles d'ongles, maquillages et sourcils
- **Parent** : P1-03
- **Priorité** : moyenne
- **Taille** : L
- **État** : à faire
- **Étiquettes** : page, contenu
- **Dépend de** : P1-03.1, P1-02C.1

**User story** : En tant que cliente, je veux parcourir des modèles d'ongles, de maquillage et de sourcils, afin de choisir avant de réserver.

**Tâches**
- [ ] Catégories de modèles par prestation
- [ ] Photos sous licence ou fournies avec l'accord écrit des personnes
- [ ] Lien « Trouver un professionnel » filtré sur la prestation

**Critères d'acceptation**
- Aucune photo prise sur Google, Instagram ou Pinterest.

### P1-04 · Étape 4 : Fiche d'une coiffure
- **Type** : étape
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : étape, page
- **Dépend de** : P1-03

**User story** : En tant que visiteur, je veux tout savoir d'une coiffure, afin de décider de l'essayer ou de la réserver.

**Tâches**
- [ ] P1-04.1 Galerie de photos, durée, entretien, fourchette de prix
- [ ] P1-04.2 Professionnels qui réalisent cette coiffure

**Critères d'acceptation**
- Boutons « Essayer » et « Trouver un professionnel » toujours visibles sur téléphone.

### P1-04.1 · Galerie de photos et informations pratiques
- **Parent** : P1-04
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : page
- **Dépend de** : P1-03.1

**User story** : En tant que visiteur, je veux voir la coiffure sous plusieurs angles, afin d'imaginer le résultat.

**Tâches**
- [ ] Galerie avec défilement au doigt, texte alternatif sur chaque photo
- [ ] Durée, entretien, fourchette de main-d'œuvre, mèches à prévoir

**Critères d'acceptation**
- Source et licence de chaque photo notées dans `docs/images.md`.

### P1-04.2 · Professionnels qui réalisent cette coiffure
- **Parent** : P1-04
- **Priorité** : moyenne
- **Taille** : S
- **État** : à faire
- **Étiquettes** : page
- **Dépend de** : P1-04.1, P1-06.1

**User story** : En tant que visiteur, je veux voir qui fait cette coiffure près de chez moi, afin de passer à la réservation.

**Tâches**
- [ ] Liste de profils avec leur prix pour cette coiffure, fixe ou discutable

**Critères d'acceptation**
- Chaque profil mène à sa page.

### P1-04.3 · Fiche en 5 vues
- **Parent** : P1-04
- **Priorité** : moyenne
- **Taille** : M
- **État** : terminé
- **Étiquettes** : page, contenu
- **Dépend de** : P1-04.1

**User story** : En tant que visiteur, je veux voir une coiffure de face, de profil, de dos et de dessus, afin de bien l'apprécier.

**Tâches**
- [ ] Visionneuse multi-vues (faite) ; vues manquantes annoncées « générées par l'IA »
- [ ] Remplacer les illustrations par des visages réalistes générés par IA, 5 vues par coiffure (voir `docs/vues-et-ia.md`)

**Critères d'acceptation**
- Mêmes personnes fictives d'un angle à l'autre ; peaux et cheveux variés.

### P1-05 · Étape 5 : Parcours d'essai simulé
- **Type** : étape
- **Priorité** : haute
- **Taille** : L
- **État** : à faire
- **Étiquettes** : étape, page
- **Dépend de** : P1-04

**User story** : En tant que visiteur, je veux voir une coiffure sur mon visage, afin de choisir sans regret.

**Tâches**
- [ ] P1-05.1 Consentement, prise de photo ou import
- [ ] P1-05.2 Attente, puis résultat avant/après « Simulation »
- [ ] P1-05.3 Cinq suggestions et « Voir d'autres modèles »

**Critères d'acceptation**
- Aucune photo n'est envoyée à un service à cette étape (simulation).

### P1-05.1 · Consentement, prise de photo ou import
- **Parent** : P1-05
- **Priorité** : haute
- **Taille** : M
- **État** : à faire
- **Étiquettes** : page, sécurité
- **Dépend de** : P1-04.1

**User story** : En tant que visiteur, je veux savoir ce que devient ma photo avant de la donner, afin de garder le contrôle.

**Tâches**
- [ ] Écran de consentement clair, séparé de toute vérification d'identité
- [ ] Caméra avec guide de cadrage, ou import depuis la galerie
- [ ] Quelques questions : longueur, densité des cheveux

**Critères d'acceptation**
- Sans accord, aucune photo n'est prise ; l'import fonctionne si la caméra échoue.

### P1-05.2 · Attente et résultat avant/après
- **Parent** : P1-05
- **Priorité** : haute
- **Taille** : M
- **État** : à faire
- **Étiquettes** : page
- **Dépend de** : P1-05.1

**User story** : En tant que visiteur, je veux comparer avant et après, afin de juger le résultat.

**Tâches**
- [ ] Écran d'attente animé, puis curseur avant/après
- [ ] Mention « Simulation » à côté de chaque résultat

**Critères d'acceptation**
- Boutons : enregistrer (plus tard avec compte), trouver un professionnel, essayer une autre.

### P1-05.3 · Cinq suggestions et « Voir d'autres modèles »
- **Parent** : P1-05
- **Priorité** : moyenne
- **Taille** : M
- **État** : à faire
- **Étiquettes** : page
- **Dépend de** : P1-05.2

**User story** : En tant que visiteur indécis, je veux que l'application me propose des modèles, afin de découvrir des idées.

**Tâches**
- [ ] Cinq propositions, dont deux visibles d'abord (économie future de l'IA)
- [ ] Bouton « Voir d'autres modèles »

**Critères d'acceptation**
- Le quota futur est expliqué sans bloquer la démonstration.

### P1-06 · Étape 6 : Vitrine des professionnels
- **Type** : étape
- **Priorité** : haute
- **Taille** : L
- **État** : terminé
- **Étiquettes** : étape, page
- **Dépend de** : P1-02.10

**User story** : En tant que visiteur, je veux trouver un professionnel fiable près de chez moi, afin de réserver.

**Tâches**
- [ ] P1-06.1 Liste avec filtres : prestation, quartier, prix
- [ ] P1-06.2 Profil : travaux, tarifs, critères, avis

**Critères d'acceptation**
- Les profils d'exemple restent signalés comme tels.

### P1-06.1 · Liste des professionnels avec filtres
- **Parent** : P1-06
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : page, fonctionnalité
- **Dépend de** : P1-02.10

**User story** : En tant que visiteur, je veux filtrer par prestation, quartier et prix, afin de trouver vite.

**Tâches**
- [ ] Filtres : prestation, salon ou domicile et distance (faits en P1-02C.3) ; quartier ; budget
- [ ] Filtres gardés dans l'adresse

**Critères d'acceptation**
- Le badge « identité vérifiée » ne laisse pas croire à une compétence certifiée.

### P1-06.2 · Page profil d'un professionnel
- **Parent** : P1-06
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : page
- **Dépend de** : P1-06.1

**User story** : En tant que visiteur, je veux voir les travaux, les prix et les avis d'un professionnel, afin de le choisir.

**Tâches**
- [ ] Galerie de réalisations, spécialités, zone
- [ ] Tarifs par coiffure : main-d'œuvre, fixe ou discutable, critères, mèches et déplacement à part
- [ ] Avis clients, bouton « Faire une demande », lien personnel à partager

**Critères d'acceptation**
- Montants au format `10 000 FCFA` (ou `10,000 FCFA` en anglais).

### P1-07 · Étape 7 : Demande de prestation
- **Type** : étape
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : étape, page
- **Dépend de** : P1-06

**User story** : En tant que client, je veux envoyer une demande précise, afin que le professionnel puisse me répondre.

**Tâches**
- [ ] P1-07.1 Formulaire : prestation, date, budget, salon ou domicile
- [ ] P1-07.2 Récapitulatif et confirmation simulée

**Critères d'acceptation**
- Le domicile est marqué « bientôt » tant que la sécurité n'est pas prête.

### P1-07.1 · Formulaire de demande
- **Parent** : P1-07
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : page, fonctionnalité
- **Dépend de** : P1-06.2

**User story** : En tant que client, je veux choisir la coiffure, la date et le lieu, afin de demander une prestation.

**Tâches**
- [ ] Prestation, date et heure, budget, chez le professionnel ou à domicile, message
- [ ] Vérification des champs, erreurs claires

**Critères d'acceptation**
- Une date passée est refusée.

### P1-07.2 · Récapitulatif et confirmation
- **Parent** : P1-07
- **Priorité** : haute
- **Taille** : S
- **État** : terminé
- **Étiquettes** : page
- **Dépend de** : P1-07.1

**User story** : En tant que client, je veux relire ma demande avant l'envoi, afin d'éviter une erreur.

**Tâches**
- [ ] Récapitulatif modifiable, confirmation de l'envoi simulé

**Critères d'acceptation**
- L'écran dit clairement que rien n'est encore envoyé.

### P1-07.3 · Confirmation et annonce des notifications
- **Parent** : P1-07
- **Priorité** : moyenne
- **Taille** : S
- **État** : terminé
- **Étiquettes** : page
- **Dépend de** : P1-07.2

**User story** : En tant que client, je veux savoir comment le professionnel sera prévenu, afin d'attendre sa réponse en confiance.

**Tâches**
- [ ] Écran « Demande envoyée » : prévenu par WhatsApp (numéro de Mostyle) et par e-mail
- [ ] Rappel : le numéro du client n'est pas transmis dans ce message

**Critères d'acceptation**
- Tant que les notifications ne sont pas branchées, l'écran dit qu'aucun message n'est réellement envoyé.

### P1-08 · Étape 8 : Compléter les comptes
- **Type** : étape
- **Priorité** : moyenne
- **Taille** : M
- **État** : en cours
- **Étiquettes** : étape, fonctionnalité
- **Dépend de** : P1-02B

**User story** : En tant qu'utilisateur, je veux vérifier mon adresse et récupérer mon mot de passe, afin de ne pas perdre mon compte.

**Tâches**
- [ ] P1-08.1 Améliorer les écrans de compte
- [ ] P1-08.2 Vérification d'adresse et mot de passe oublié, avec un service d'e-mail

**Critères d'acceptation**
- Aucun e-mail n'est annoncé comme envoyé s'il ne l'est pas.

### P1-08.1 · Améliorer les écrans de compte
- **Parent** : P1-08
- **Priorité** : moyenne
- **Taille** : S
- **État** : terminé
- **Étiquettes** : page
- **Dépend de** : P1-02B.3

**User story** : En tant qu'utilisateur, je veux des écrans de compte clairs, afin de m'y retrouver.

**Tâches**
- [ ] Modifier le nom, la ville, la langue ; supprimer son compte

**Critères d'acceptation**
- La suppression demande une confirmation.

### P1-08.2 · Vérification d'adresse et mot de passe oublié
- **Parent** : P1-08
- **Priorité** : moyenne
- **Taille** : M
- **État** : en cours
- **Étiquettes** : fonctionnalité, sécurité
- **Dépend de** : P1-08.1

Tâche technique.

**Tâches**
- [ ] Choisir et brancher un service d'e-mail
- [ ] Vérifier l'adresse par un code envoyé par e-mail, avant d'activer le compte
- [ ] Contrôler les adresses avec une API de vérification (adresse jetable, domaine inexistant)
- [ ] Mot de passe oublié ; plus tard, connexion par clé d'accès (passkey)
- [ ] E-mails en français et en anglais

**Critères d'acceptation**
- Les liens expirent ; les tentatives sont limitées.

### P1-09 · Étape 9 : Espace client
- **Type** : étape
- **Priorité** : moyenne
- **Taille** : M
- **État** : en cours
- **Étiquettes** : étape, page
- **Dépend de** : P1-02B

**User story** : En tant que client, je veux retrouver mes essais, favoris et demandes, afin de suivre mes projets.

**Tâches**
- [ ] P1-09.1 Essais enregistrés et favoris
- [ ] P1-09.2 Mes demandes et mon profil

**Critères d'acceptation**
- Toutes les rubriques sont accessibles depuis le menu du compte.

### P1-09.1 · Essais enregistrés et favoris
- **Parent** : P1-09
- **Priorité** : moyenne
- **Taille** : M
- **État** : à faire
- **Étiquettes** : page
- **Dépend de** : P1-05.2

**User story** : En tant que client, je veux garder les essais qui me plaisent, afin de les montrer au coiffeur.

**Tâches**
- [ ] Liste des essais, suppression, favoris coiffures et professionnels
- [ ] Fiche à montrer au coiffeur : image, longueur, mèches, durée, budget

**Critères d'acceptation**
- Supprimer un essai supprime la photo.

### P1-09.2 · Mes demandes et mon profil
- **Parent** : P1-09
- **Priorité** : moyenne
- **Taille** : S
- **État** : terminé
- **Étiquettes** : page
- **Dépend de** : P1-07.2

**User story** : En tant que client, je veux voir l'état de mes demandes, afin de savoir où j'en suis.

**Tâches**
- [ ] Demandes : en attente, acceptée, refusée, terminée

**Critères d'acceptation**
- Chaque demande mène à sa discussion.

### P1-10 · Étape 10 : Chat et négociation simulés
- **Type** : étape
- **Priorité** : haute
- **Taille** : L
- **État** : terminé
- **Étiquettes** : étape, page
- **Dépend de** : P1-07

**User story** : En tant que client ou professionnel, je veux discuter et m'accorder sur un prix, afin de conclure.

**Tâches**
- [ ] P1-10.1 Liste des discussions et conversation
- [ ] P1-10.2 Proposer, accepter, refuser, contre-proposer un prix
- [ ] P1-10.3 Message sur la conservation des échanges

**Critères d'acceptation**
- Une négociation complète peut être jouée avec des données d'exemple.

### P1-10.1 · Liste des discussions et conversation
- **Parent** : P1-10
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : page
- **Dépend de** : P1-07.2

**User story** : En tant qu'utilisateur, je veux retrouver mes conversations, afin de suivre mes échanges.

**Tâches**
- [ ] Liste avec non-lus, conversation avec champ d'envoi, signalement d'un message

**Critères d'acceptation**
- Le clavier du téléphone ne cache pas le champ d'envoi.

### P1-10.2 · Négociation du prix
- **Parent** : P1-10
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : fonctionnalité
- **Dépend de** : P1-10.1

**User story** : En tant que client, je veux proposer un prix quand il est discutable, afin de trouver un accord.

**Tâches**
- [ ] « Proposer un prix », accepter, refuser, contre-proposition
- [ ] Montant accordé enregistré avec le détail, base de l'acompte

**Critères d'acceptation**
- Le prix accordé ne change ensuite qu'avec l'accord des deux.

### P1-10.3 · Information sur la conservation des échanges
- **Parent** : P1-10
- **Priorité** : haute
- **Taille** : S
- **État** : terminé
- **Étiquettes** : juridique, sécurité
- **Dépend de** : P1-10.1

Tâche de conformité.

**Tâches**
- [ ] Message avant la première discussion : messages conservés et consultables en cas de signalement, de litige ou d'alerte

**Critères d'acceptation**
- Le message s'affiche avant le premier envoi.

### P1-11 · Étape 11 : Espace professionnel
- **Type** : étape
- **Priorité** : haute
- **Taille** : L
- **État** : terminé
- **Étiquettes** : étape, page
- **Dépend de** : P1-02B

**User story** : En tant que professionnel, je veux gérer ma vitrine et mes demandes, afin de trouver des clients.

**Tâches**
- [ ] P1-11.1 Demandes reçues
- [ ] P1-11.2 Mes réalisations, avec envoi de photos
- [ ] P1-11.3 Mes tarifs par coiffure
- [ ] P1-11.4 Mes disponibilités

**Critères d'acceptation**
- Le professionnel peut modifier ses données d'exemple ; les actions donnent un résultat visible.

### P1-11.1 · Demandes reçues
- **Parent** : P1-11
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : page
- **Dépend de** : P1-07.2

**User story** : En tant que professionnel, je veux voir et traiter les demandes, afin de répondre vite.

**Tâches**
- [ ] Liste, détail, accepter, refuser, ouvrir la discussion

**Critères d'acceptation**
- Une demande acceptée passe dans « À venir ».

### P1-11.2 · Mes réalisations : envoi de photos
- **Parent** : P1-11
- **Priorité** : haute
- **Taille** : L
- **État** : terminé
- **Étiquettes** : page, fonctionnalité, sécurité
- **Dépend de** : P1-02B.3

**User story** : En tant que professionnel, je veux publier les photos des coiffures que j'ai réalisées, afin de montrer mon savoir-faire.

**Tâches**
- [ ] Ajouter des photos depuis le téléphone, choisir la coiffure du catalogue, légende
- [ ] Case obligatoire : « J'ai l'accord écrit de la personne photographiée »
- [ ] Aperçu, recadrage, suppression ; photo « en attente de validation » (P1-12.2)

**Critères d'acceptation**
- Images redimensionnées avant envoi ; formats et poids limités.

### P1-11.3 · Mes tarifs par coiffure
- **Parent** : P1-11
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : page, fonctionnalité
- **Dépend de** : P1-11.2

**User story** : En tant que professionnel, je veux fixer mon prix pour chaque coiffure, afin d'être payé correctement.

**Tâches**
- [ ] Main-d'œuvre, prix fixe ou discutable, critères cochés ou écrits
- [ ] Mèches et déplacement à part, durée

**Critères d'acceptation**
- Le client voit exactement ces informations sur le profil.

### P1-11.4 · Mes disponibilités
- **Parent** : P1-11
- **Priorité** : moyenne
- **Taille** : M
- **État** : terminé
- **Étiquettes** : page
- **Dépend de** : P1-11.1

**User story** : En tant que professionnel, je veux indiquer mes jours et horaires, afin de ne recevoir que des demandes possibles.

**Tâches**
- [ ] Jours et heures, congés, se déplace ou non, quartiers couverts

**Critères d'acceptation**
- Le formulaire de demande tient compte des disponibilités.

### P1-11.5 · Catalogue de réalisations en plusieurs vues
- **Parent** : P1-11
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : page, fonctionnalité, contenu
- **Dépend de** : P1-02B.2

**User story** : En tant que professionnel, je veux publier mes réalisations sous plusieurs angles, afin que les clients jugent bien mon travail.

**Tâches**
- [ ] Photos par vue : 5 vues pour la coiffure (face, profils, dos, dessus), la main pour les ongles, le visage pour le maquillage
- [ ] Photos réduites dans le navigateur, réencodées sans métadonnées, stockées hors du dossier public
- [ ] Accord écrit de la personne photographiée, confirmé à l'envoi
- [ ] « Présenter sur une cliente » : annonce de l'essai par IA (S-05, P2-05)

**Critères d'acceptation**
- Les réalisations apparaissent sur la page publique du professionnel (`/pro/[id]`).

### P1-12 · Étape 12 : Espace administrateur
- **Type** : étape
- **Priorité** : haute
- **Taille** : L
- **État** : en cours
- **Étiquettes** : étape, page
- **Dépend de** : P1-02B

**User story** : En tant qu'administrateur, je veux vérifier les professionnels, modérer les photos et gérer le catalogue, afin de garder un site sûr et soigné.

**Tâches**
- [ ] P1-12.1 Vérification des professionnels
- [ ] P1-12.2 Modération des photos
- [ ] P1-12.3 Signalements
- [ ] P1-12.4 Gestion du catalogue des coiffures

**Critères d'acceptation**
- Accès réservé au rôle administrateur, vérifié côté serveur ; chaque action est enregistrée.

### P1-12.1 · Vérification des professionnels
- **Parent** : P1-12
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : page, sécurité
- **Dépend de** : P1-02B.2

**User story** : En tant qu'administrateur, je veux valider ou refuser un profil « À vérifier », afin de ne montrer que des profils sérieux.

**Tâches**
- [ ] Liste des profils à vérifier, détail, valider, refuser avec motif

**Critères d'acceptation**
- Un profil refusé n'apparaît pas dans la vitrine.

### P1-12.2 · Modération des photos
- **Parent** : P1-12
- **Priorité** : haute
- **Taille** : M
- **État** : à faire
- **Étiquettes** : page, sécurité, contenu
- **Dépend de** : P1-11.2

**User story** : En tant qu'administrateur, je veux valider les photos envoyées, afin d'écarter les images volées ou inadaptées.

**Tâches**
- [ ] File d'attente, aperçu, valider, refuser avec motif, retirer une photo publiée

**Critères d'acceptation**
- Une photo n'est publique qu'après validation.

### P1-12.3 · Signalements
- **Parent** : P1-12
- **Priorité** : moyenne
- **Taille** : M
- **État** : terminé
- **Étiquettes** : page, sécurité
- **Dépend de** : P1-10.1

**User story** : En tant qu'administrateur, je veux traiter les signalements, afin de protéger les utilisateurs.

**Tâches**
- [ ] Liste, détail, décision ; consultation d'un chat seulement sur signalement, avec trace

**Critères d'acceptation**
- Chaque consultation de conversation est enregistrée.

### P1-12.4 · Gestion du catalogue des coiffures
- **Parent** : P1-12
- **Priorité** : haute
- **Taille** : M
- **État** : à faire
- **Étiquettes** : page, contenu
- **Dépend de** : P1-03.1

**User story** : En tant qu'administrateur, je veux ajouter et modifier les coiffures du catalogue, afin de le garder à jour.

**Tâches**
- [ ] Ajouter, modifier, masquer une coiffure : noms français et anglais, mots-clés, univers, types de cheveux, durée, fourchette, photos
- [ ] Source et licence obligatoires pour chaque photo

**Critères d'acceptation**
- Une coiffure sans photo autorisée ne peut pas être publiée.

### P1-13 · Étape 13 : Finitions
- **Type** : étape
- **Priorité** : moyenne
- **Taille** : M
- **État** : à vérifier
- **Étiquettes** : étape, page
- **Dépend de** : P1-12

**User story** : En tant que visiteur, je veux un site complet et rapide, afin de l'utiliser sans accroc.

**Tâches**
- [ ] P1-13.1 Pages légales, contact et erreur 404
- [ ] P1-13.2 Installation sur le téléphone
- [ ] P1-13.3 Contrôle complet

**Critères d'acceptation**
- Lighthouse mobile : 90 en accessibilité et 80 en performance sur toutes les pages.

### P1-13.1 · Pages légales, contact et 404
- **Parent** : P1-13
- **Priorité** : moyenne
- **Taille** : S
- **État** : à vérifier
- **Étiquettes** : page, juridique
- **Dépend de** : PAR-05

Tâche de conformité.

**Tâches**
- [ ] Textes définitifs, validés par un juriste ; formulaire de contact branché

**Critères d'acceptation**
- Plus aucune mention « À compléter ».

### P1-13.2 · Installation sur le téléphone (PWA)
- **Parent** : P1-13
- **Priorité** : moyenne
- **Taille** : M
- **État** : à vérifier
- **Étiquettes** : fonctionnalité
- **Dépend de** : P1-02.10

**User story** : En tant que visiteur, je veux installer Mostyle sur mon écran d'accueil, afin de l'ouvrir comme une application.

**Tâches**
- [ ] Bouton « Installer » sur Android, petit guide pour iPhone
- [ ] Page hors connexion simple

**Critères d'acceptation**
- L'application s'ouvre en plein écran avec son icône.

### P1-13.3 · Contrôle complet : mobile, accessibilité, vitesse
- **Parent** : P1-13
- **Priorité** : haute
- **Taille** : M
- **État** : à vérifier
- **Étiquettes** : technique
- **Dépend de** : P1-13.1, P1-13.2

Tâche technique.

**Tâches**
- [ ] Toutes les pages : 5 largeurs, clavier, lecteur d'écran, deux langues, deux thèmes
- [ ] Retirer la page interne `/guide-de-style`

**Critères d'acceptation**
- Rapport de contrôle joint à la pull request.

---

## Travaux en parallèle de la phase 1

### PAR-01 · Banque d'images et diversité du catalogue
- **Type** : étape
- **Priorité** : haute
- **Taille** : L
- **État** : terminé
- **Étiquettes** : étape, contenu, parallèle
- **Dépend de** : —
- **Jalon** : Interfaces (phase 1)

**User story** : En tant que visiteur, quelle que soit mon origine, je veux voir des coiffures pour mon type de cheveux, afin de me sentir concerné.

**Tâches**
- [ ] PAR-01.1 Photos libres de droits, vérifiées
- [ ] PAR-01.2 Coiffures pour tous les types de cheveux
- [ ] PAR-01.3 Illustrations : peaux claires et cheveux lisses, ondulés, bouclés

**Critères d'acceptation**
- Aucune image reprise de Google, Instagram ou Pinterest.

### PAR-01.1 · Photos libres de droits, vérifiées une à une
- **Parent** : PAR-01
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : contenu, juridique, parallèle
- **Dépend de** : —
- **Jalon** : Interfaces (phase 1)

Tâche de contenu.

**Tâches**
- [ ] Chercher sur Unsplash et Pexels (usage commercial autorisé)
- [ ] Vérifier que chaque photo montre bien la coiffure nommée
- [ ] Noter source, auteur et licence dans `docs/images.md`

**Critères d'acceptation**
- Une photo au moins par coiffure, ou l'illustration en attendant.

### PAR-01.2 · Coiffures pour tous les types de cheveux
- **Parent** : PAR-01
- **Priorité** : haute
- **Taille** : M
- **État** : terminé
- **Étiquettes** : contenu, parallèle
- **Dépend de** : —
- **Jalon** : Interfaces (phase 1)

**User story** : En tant que visiteur aux cheveux lisses ou ondulés, je veux trouver des coiffures pour moi, afin d'utiliser Mostyle moi aussi.

**Tâches**
- [ ] Homme : undercut, coupe classique avec raie, quiff, coupe texturée, mi-longs ondulés, barbe taillée
- [ ] Femme : carré, longs lisses, boucles et ondulations, queue de cheval, tresse classique, pixie, frange
- [ ] Textes en français et en anglais, mots-clés, types de cheveux

**Critères d'acceptation**
- Au moins 40 coiffures au total, réparties entre homme et femme.

### PAR-01.3 · Illustrations : peaux claires et nouveaux types de cheveux
- **Parent** : PAR-01
- **Priorité** : moyenne
- **Taille** : M
- **État** : terminé
- **Étiquettes** : contenu, design, parallèle
- **Dépend de** : —
- **Jalon** : Interfaces (phase 1)

Tâche de contenu.

**Tâches**
- [ ] Teintes de peau claires et intermédiaires
- [ ] Dessins de cheveux lisses, ondulés, bouclés, châtains, blonds, roux

**Critères d'acceptation**
- La démonstration propose au moins un portrait aux cheveux lisses.

### PAR-02 · Tester l'essai par IA
- **Type** : étape
- **Priorité** : haute
- **Taille** : M
- **État** : en cours
- **Étiquettes** : étape, parallèle, technique
- **Dépend de** : P1-02.10
- **Jalon** : Interfaces (phase 1)

**User story** : En tant que porteur du projet, je veux savoir si l'IA rend bien les tresses et les cheveux crépus, afin de décider de la suite.

**Tâches**
- [ ] 2 ou 3 services, 10 coiffures, 10 volontaires aux cheveux variés, avec leur accord écrit
- [ ] Grille de notation ; coût réel par série de cinq modèles

**Critères d'acceptation**
- Décision notée : on continue si au moins 7 résultats sur 10 sont jugés crédibles.

### PAR-03 · Interroger le terrain
- **Type** : étape
- **Priorité** : moyenne
- **Taille** : M
- **État** : à faire
- **Étiquettes** : étape, parallèle
- **Dépend de** : —
- **Jalon** : Interfaces (phase 1)

**User story** : En tant que porteur du projet, je veux l'avis de vrais professionnels et clients, afin de fixer les prix et la commission.

**Tâches**
- [ ] 10 professionnels et 10 clients à Douala ou Yaoundé
- [ ] Questions : prix, commission de 10 %, domicile, essai par IA

**Critères d'acceptation**
- Synthèse écrite dans `docs/terrain.md`.

### PAR-04 · Nom, marque et domaine
- **Type** : étape
- **Priorité** : moyenne
- **Taille** : S
- **État** : à faire
- **Étiquettes** : étape, parallèle, juridique
- **Dépend de** : —
- **Jalon** : Interfaces (phase 1)

Tâche administrative.

**Tâches**
- [ ] Vérifier Mostyle : marque à l'OAPI, réseaux sociaux
- [ ] Réserver le domaine en .com, puis en .cm

**Critères d'acceptation**
- Domaine réservé au nom du projet.

### PAR-05 · Questions juridiques
- **Type** : étape
- **Priorité** : haute
- **Taille** : M
- **État** : à faire
- **Étiquettes** : étape, parallèle, juridique
- **Dépend de** : —
- **Jalon** : Interfaces (phase 1)

Tâche de conformité.

**Tâches**
- [ ] Loi n° 2024/017 : autorisation des traitements et transferts à l'étranger
- [ ] RGPD si exploitation depuis la France ; conditions d'exercice des métiers
- [ ] Procédure de remise des pièces d'identité aux autorités, validée par un avocat

**Critères d'acceptation**
- Avis écrit d'un juriste avant l'ouverture au public.

---

### PAR-06 · Comparer les IA pour les ongles, le maquillage et le microblading
- **Priorité** : moyenne
- **Taille** : M
- **État** : à faire
- **Étiquettes** : parallèle, fonctionnalité
- **Dépend de** : PAR-02

**User story** : En tant que porteur du projet, je veux une IA de bonne qualité à un prix raisonnable, afin de proposer d'autres essais que la coiffure.

**Tâches**
- [ ] Essais : modèles d'ongles sur la photo des mains, maquillage et sourcils sur la photo du visage
- [ ] Tableau : qualité, prix par essai, délai, conditions d'usage des photos
- [ ] Recommandation pour la phase 2

**Critères d'acceptation**
- Le coût par essai est connu, pour fixer les crédits (2 essais gratuits, puis payants).

## Jalon : Fonctionnement (phase 2)

Plus général, à affiner le moment venu.

### P2-01 · Modèle de données complet
- **Type** : étape
- **Priorité** : haute
- **Taille** : L
- **État** : en cours
- **Étiquettes** : étape, technique
- **Dépend de** : P1-02B

Tâche technique.

**Tâches**
- [ ] Coiffures, photos, profils, réalisations, tarifs, disponibilités, demandes, messages, avis, signalements
- [ ] Migrations versionnées, données d'exemple séparées

**Critères d'acceptation**
- Le schéma est relu et validé avant la première migration.

### P2-02 · Stockage et traitement des photos
- **Type** : étape
- **Priorité** : haute
- **Taille** : L
- **État** : à vérifier
- **Étiquettes** : étape, technique, sécurité
- **Dépend de** : P2-01

Tâche technique.

**Tâches**
- [ ] Stockage des photos, redimensionnement, formats légers
- [ ] Suppression des données de localisation (EXIF), contrôle du type de fichier
- [ ] Brancher l'envoi des pros (P1-11.2) et la modération (P1-12.2)

**Critères d'acceptation**
- Une photo refusée ou supprimée disparaît du stockage.

### P2-03 · Catalogue et profils réels
- **Type** : étape
- **Priorité** : haute
- **Taille** : M
- **État** : en cours
- **Étiquettes** : étape, fonctionnalité
- **Dépend de** : P2-01, P2-02

**User story** : En tant que visiteur, je veux voir de vraies coiffures et de vrais professionnels, afin de réserver pour de bon.

**Tâches**
- [ ] Catalogue, fiches et vitrine lus depuis la base
- [ ] Recherche « près de moi » avec PostGIS et carte Leaflet

**Critères d'acceptation**
- Les données d'exemple ne sont plus visibles en production.

### P2-04 · Demandes réelles et chat en direct
- **Type** : étape
- **Priorité** : haute
- **Taille** : L
- **État** : en cours
- **Étiquettes** : étape, fonctionnalité
- **Dépend de** : P2-03

**User story** : En tant que client, je veux envoyer une vraie demande et discuter en direct, afin de conclure rapidement.

**Tâches**
- [ ] Demandes enregistrées, notifications
- [ ] Chat en direct avec Socket.IO, négociation enregistrée

**Critères d'acceptation**
- Les messages arrivent sans recharger la page.

### P2-05 · Essai par IA réel
- **Type** : étape
- **Priorité** : haute
- **Taille** : L
- **État** : à faire
- **Étiquettes** : étape, fonctionnalité, sécurité
- **Dépend de** : PAR-02, P2-01

**User story** : En tant que visiteur, je veux un vrai essai sur ma photo, afin de voir la coiffure sur moi.

**Tâches**
- [ ] Service choisi après PAR-02, clés côté serveur uniquement
- [ ] Quota gratuit par compte, plafond de dépense par jour, résultats réutilisés avec accord
- [ ] Deux modèles d'abord, trois de plus au défilement

**Critères d'acceptation**
- La photo est supprimée rapidement, sauf choix contraire.

### P2-06 · Acompte par paiement mobile
- **Type** : étape
- **Priorité** : haute
- **Taille** : L
- **État** : à faire
- **Étiquettes** : étape, fonctionnalité
- **Dépend de** : P2-04

**User story** : En tant que client, je veux payer un acompte par MTN MoMo ou Orange Money, afin de confirmer mon rendez-vous.

**Tâches**
- [ ] Agrégateur Notch Pay ou MeSomb
- [ ] Commission de 10 % sur la main-d'œuvre seulement ; essais supplémentaires payants

**Critères d'acceptation**
- Chaque paiement est vérifié côté serveur.

### P2-07 · Avis clients et signalements réels
- **Type** : étape
- **Priorité** : moyenne
- **Taille** : M
- **État** : à vérifier
- **Étiquettes** : étape, fonctionnalité
- **Dépend de** : P2-04

**User story** : En tant que client, je veux laisser un avis après une prestation, afin d'aider les autres.

**Tâches**
- [ ] Avis seulement après une prestation terminée ; signalement d'un avis

**Critères d'acceptation**
- Pas d'avis sans prestation réelle.

---

### P2-10 · Activation du compte professionnel : pièce d'identité et visage
- **Priorité** : haute
- **Taille** : L
- **État** : à faire
- **Étiquettes** : fonctionnalité, sécurité, juridique
- **Dépend de** : P2-01, P1-02B.2

**User story** : En tant que client, je veux que chaque professionnel soit vérifié, afin d'être en sécurité, surtout à domicile.

**Tâches**
- [ ] Après les informations de base, le professionnel complète son compte : formulaire d'identité (type et numéro de pièce, dates de délivrance et d'expiration)
- [ ] Scan du recto et du verso de la pièce, puis selfie en direct
- [ ] Comparaison du visage et lecture des dates par un service spécialisé ; examen par l'équipe en cas de doute
- [ ] Tant que ce n'est pas fait, le compte reste inactif et la vitrine invisible
- [ ] Rappel avant l'expiration de la pièce

**Critères d'acceptation**
- Images supprimées après la décision ; consentement distinct ; voir `docs/acteurs-et-roles.md`.

### P2-11 · Assistant conversationnel par IA
- **Priorité** : moyenne
- **Taille** : M
- **État** : à faire
- **Étiquettes** : fonctionnalité, proposé
- **Dépend de** : P2-01

**User story** : En tant que visiteur, je veux poser mes questions à l'assistant en langage courant, afin d'être guidé dans l'application sans chercher.

**Tâches**
- [ ] Choisir un service d'IA avec une offre gratuite (limite par jour) et le comparer
- [ ] Écrire le prompt complet : ce qu'est Mostyle, les pages, les prestations, les règles (prix en FCFA, simulation, données personnelles)
- [ ] Brancher l'assistant actuel (19 sujets) : réponses de l'IA quand la question est inconnue, réponses locales si la limite est atteinte
- [ ] Limite d'usage par personne et protection contre les abus

**Critères d'acceptation**
- Sans clé ou limite atteinte, l'assistant continue de répondre avec les sujets locaux.
- Aucune donnée personnelle envoyée au service sans le dire.

### P2-08 · Recherche par proximité avec PostGIS
- **Priorité** : haute
- **Taille** : M
- **État** : à faire
- **Étiquettes** : fonctionnalité, technique
- **Dépend de** : P2-01, P2-03

**User story** : En tant que client, je veux les vrais professionnels les plus proches, afin de choisir sans traverser la ville.

**Tâches**
- [ ] Localisation exacte du salon, ou du domicile du professionnel qui se déplace, choisie sur une carte (au début : seulement le quartier)
- [ ] Position du salon (et zone de déplacement) enregistrée dans la base
- [ ] Requête PostGIS : professionnels triés par distance, filtrés par prestation et par déplacement
- [ ] La position du client sert à la recherche, sans être conservée

**Critères d'acceptation**
- La position exacte d'un professionnel à domicile n'est jamais affichée aux clients.

### P2-09 · Notifications WhatsApp et e-mail
- **Priorité** : haute
- **Taille** : L
- **État** : en cours
- **Étiquettes** : fonctionnalité, sécurité
- **Dépend de** : P2-04

**User story** : En tant que professionnel, je veux être prévenu sur WhatsApp quand un client me sollicite, afin de répondre vite.

**Tâches**
- [ ] Numéro WhatsApp Business de Mostyle et modèle de message générique, avec un lien vers la demande
- [ ] E-mail en solution de secours ; SMS seulement en dernier recours
- [ ] Accord du professionnel pour recevoir ces messages, et moyen de les arrêter
- [ ] Coût par message estimé et plafonné

**Critères d'acceptation**
- Le message ne contient ni le numéro ni les données du client : seulement le lien.

## Jalon : Ouverture au public (phase 3)

### P3-01 · Mise en ligne du site officiel
- **Type** : étape
- **Priorité** : haute
- **Taille** : M
- **État** : à faire
- **Étiquettes** : étape, technique
- **Dépend de** : P2-03, PAR-04

Tâche technique.

**Tâches**
- [ ] VPS OVHcloud, Docker, domaine, HTTPS
- [ ] Version de test séparée (Oracle Free)

**Critères d'acceptation**
- Déploiement documenté et reproductible.

### P3-02 · Sauvegardes et surveillance
- **Type** : étape
- **Priorité** : haute
- **Taille** : M
- **État** : à faire
- **Étiquettes** : étape, technique, sécurité
- **Dépend de** : P3-01

Tâche technique.

**Tâches**
- [ ] Sauvegarde chiffrée chaque nuit vers un autre fournisseur
- [ ] Restauration essayée ; alerte si le site tombe

**Critères d'acceptation**
- Une restauration complète a été testée et notée.

### P3-03 · Validation juridique finale
- **Type** : étape
- **Priorité** : haute
- **Taille** : M
- **État** : à faire
- **Étiquettes** : étape, juridique
- **Dépend de** : PAR-05

Tâche de conformité.

**Tâches**
- [ ] Pages légales définitives ; autorisations demandées si nécessaire

**Critères d'acceptation**
- Avis du juriste joint au dossier.

### P3-04 · Pilote dans une ville
- **Type** : étape
- **Priorité** : haute
- **Taille** : L
- **État** : à faire
- **Étiquettes** : étape, contenu
- **Dépend de** : P3-01, P3-03

**User story** : En tant que porteur du projet, je veux lancer dans une ville avec de vrais professionnels, afin de mesurer l'intérêt réel.

**Tâches**
- [ ] Une vingtaine de vrais profils avant d'ouvrir
- [ ] Mesurer combien d'essais mènent à une réservation
- [ ] Vidéos avant/après avec l'accord des personnes filmées ; partage WhatsApp des vitrines

**Critères d'acceptation**
- Tableau de suivi des essais, demandes et réservations.

---

## Jalon : Suite

### S-01 · Prestations à domicile sécurisées (version 2)
- **Type** : étape
- **Priorité** : haute
- **Taille** : L
- **État** : à faire
- **Étiquettes** : étape, sécurité
- **Dépend de** : P3-04

**User story** : En tant que client ou professionnel, je veux une prestation à domicile encadrée, afin d'être en sécurité.

**Tâches**
- [ ] Vérification d'identité des deux côtés (Didit ou Smile ID), majeurs uniquement
- [ ] Adresse exacte visible après l'acompte seulement
- [ ] Contact de confiance, confirmation de fin, relances, bouton SOS
- [ ] Permanence humaine joignable pendant les heures d'ouverture

**Critères d'acceptation**
- Aucune visite possible sans identité vérifiée des deux côtés.

### S-02 · Abonnement Pro et agenda
- **Type** : étape
- **Priorité** : moyenne
- **Taille** : M
- **État** : à faire
- **Étiquettes** : étape, fonctionnalité
- **Dépend de** : P2-06

**User story** : En tant que professionnel, je veux un agenda et des statistiques, afin de mieux gérer mon activité.

**Tâches**
- [ ] Abonnement de 3 000 à 5 000 FCFA par mois ; agenda en temps réel ; statistiques

**Critères d'acceptation**
- La mise en avant payante est toujours signalée « sponsorisée ».

### S-03 · Dressing virtuel (version 3)
- **Type** : étape
- **Priorité** : basse
- **Taille** : L
- **État** : à faire
- **Étiquettes** : étape, fonctionnalité
- **Dépend de** : P2-05

**User story** : En tant que visiteur, je veux voir un vêtement porté sur ma silhouette, afin de choisir avant d'acheter.

**En attente** : partie mise en pause le 8 décembre 2026 ; le site l'affiche « bientôt ».

**Tâches**
- [ ] Essai de vêtements sur une photo du corps entier
- [ ] Conseils de style, boutiques partenaires

**Critères d'acceptation**
- L'image montre le style, pas la taille exacte, et le dit.

### S-04 · Petits plus prévus dans la fiche
- **Type** : étape
- **Priorité** : basse
- **Taille** : M
- **État** : à faire
- **Étiquettes** : étape, fonctionnalité
- **Dépend de** : P2-03

**User story** : En tant qu'utilisateur sur données mobiles, je veux une application légère et facile à partager, afin de l'utiliser au quotidien.

**Tâches**
- [ ] Partage d'un résultat sur WhatsApp
- [ ] Mode économe en données (images légères)
- [ ] Lien personnel de vitrine pour chaque professionnel

**Critères d'acceptation**
- Le mode économe divise au moins par deux le poids des pages.

---

### S-05 · Essais par IA : ongles, maquillage et microblading
- **Type** : étape
- **Priorité** : moyenne
- **Taille** : L
- **État** : à faire
- **Étiquettes** : étape, fonctionnalité
- **Dépend de** : P2-05, PAR-06

**User story** : En tant que cliente, je veux voir un modèle d'ongles, un maquillage ou des sourcils sur moi, afin de choisir avant de réserver.

**Tâches**
- [ ] S-05.1 Essai d'ongles et de nail art
- [ ] S-05.2 Essai de maquillage
- [ ] S-05.3 Essai de microblading et de sourcils

**Critères d'acceptation**
- Chaque résultat porte la mention « Simulation ». Mêmes règles de consentement et de suppression que pour l'essai de coiffure.

### S-05.1 · Essai d'ongles et de nail art
- **Parent** : S-05
- **Priorité** : moyenne
- **Taille** : L
- **État** : à faire
- **Étiquettes** : fonctionnalité
- **Dépend de** : P2-05, PAR-06

**User story** : En tant que cliente, je veux photographier ou filmer mes ongles et y voir différents modèles, afin de choisir le plus beau.

**Tâches**
- [ ] Photo des mains (ou courte vidéo), consentement
- [ ] Modèles d'ongles posés sur la photo, avant/après
- [ ] Lien vers les professionnels de l'onglerie proches

**Critères d'acceptation**
- La photo des mains est supprimée rapidement, sauf choix contraire.

### S-05.2 · Essai de maquillage
- **Parent** : S-05
- **Priorité** : moyenne
- **Taille** : L
- **État** : à faire
- **Étiquettes** : fonctionnalité
- **Dépend de** : P2-05, PAR-06

**User story** : En tant que cliente, je veux voir un maquillage sur mon visage, afin de choisir le style de ma soirée ou de mon mariage.

**Tâches**
- [ ] Looks de maquillage appliqués sur la photo du visage
- [ ] Lien vers les maquilleuses proches

**Critères d'acceptation**
- Le rendu fonctionne sur toutes les couleurs de peau.

### S-05.3 · Essai de microblading et de sourcils
- **Parent** : S-05
- **Priorité** : moyenne
- **Taille** : L
- **État** : à faire
- **Étiquettes** : fonctionnalité
- **Dépend de** : P2-05, PAR-06

**User story** : En tant que cliente, je veux voir sur mon visage des sourcils réalisés chez d'autres personnes, afin de savoir lesquels me vont.

**Tâches**
- [ ] Modèles de sourcils issus de réalisations (avec l'accord écrit des personnes)
- [ ] Simulation sur la photo du visage

**Critères d'acceptation**
- Les photos de réalisations utilisées comme modèles ont l'accord écrit des personnes.

## Propositions hors documents

Ces idées ne figurent pas dans la fiche de cadrage ni dans la ROADMAP. Elles sont à valider avant d'être ajoutées au backlog :

- **Avant/après publiés par les pros** : une photo avant et une photo après sur chaque réalisation, pour montrer la transformation.
- **« Cette coiffure me va-t-elle ? »** : sur la fiche, indiquer les types de visage et de cheveux pour lesquels le modèle est conseillé.
- **Alerte de disponibilité** : être prévenu quand un professionnel proche propose une coiffure enregistrée en favori.

## Vérifications faites sur ce backlog

- **Doublons** : la galerie 3D figure une seule fois (P1-02.9). L'envoi de photos est décrit dans P1-11.2 pour l'interface et dans P2-02 pour le stockage réel.
- **Oublis comblés** :
  - la diversité des cheveux (PAR-01.2, PAR-01.3, P1-03.2) ;
  - la modération des photos (P1-12.2) ;
  - la fiche à montrer au coiffeur (P1-09.1) ;
  - le retrait de `/guide-de-style` (P1-13.3).
- **Ordre des dépendances** : `node scripts/backlog.mjs` vérifie qu'aucune dépendance n'est cassée et qu'il n'y a pas de cycle. Deux éléments attendent une étape qui vient plus loin dans la liste ; c'est voulu :
  - la liste des pros sur la fiche coiffure (P1-04.2) attend la vitrine (P1-06.1) ;
  - le filtre par type de cheveux (P1-03.2) attend les nouvelles coiffures (PAR-01.2).
- **Envoi de photos** : l'interface (P1-11.2) arrive avant sa modération (P1-12.2), puis avant le stockage réel (P2-02).
