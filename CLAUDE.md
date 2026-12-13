# Mostyle

Application web de beauté, pour les hommes et les femmes, destinée d'abord au Cameroun.
Elle permet d'essayer une coiffure (puis des ongles, un maquillage, des sourcils) sur soi, puis de trouver et réserver un professionnel de la beauté, au salon ou à domicile.
Acteurs, rôles, prestations et notifications : `docs/acteurs-et-roles.md`.

L'ordre de travail est dans `ROADMAP.md`. Lis-le au début de chaque session.
Les règles propres à la version installée de Next.js sont dans `AGENTS.md`.

## Façon de travailler

- Réponds en français, avec des mots simples.
- Avance page par page, élément par élément. Ne commence pas l'étape suivante sans mon accord.
- Avant de coder une étape, annonce en quelques lignes ce que tu vas faire.
- À la fin d'une étape, dis ce qui a changé, comment le voir et ce qui vient ensuite.
- Commence par les interfaces, avec des données d'exemple. La base locale et les comptes arrivent après la validation de la landing page. Pas encore d'IA ni de paiement.
- Les demandes détaillées sont dans `docs/prompts/`. Suis seulement celle que je te demande.
- Les boutons doivent répondre : navigation, ouverture d'un menu, message ou état simulé. Aucun bouton mort.
- Mets `ROADMAP.md` à jour quand une étape est terminée.

## Git

- Une branche par étape : `feat/accueil`, `feat/catalogue`, etc.
- Un commit par petit élément terminé, avec un message clair : `feat(accueil): ajoute la barre de recherche`.
- Vérifie que le projet compile et que le lint passe avant chaque commit.
- Pousse la branche après les commits, puis ouvre une pull request. La fusion dans `main` attend mon accord.
- Ne committe jamais de secret. Les clés vont dans `.env.local`, ignoré par Git.

## Technologies

- Next.js (App Router), React, TypeScript strict
- Tailwind CSS, composants shadcn/ui et 21st.dev
- Après la landing page : PostgreSQL en local, Prisma 7 et Better Auth
- Plus tard : PostGIS, Socket.IO pour le chat, Docker sur un VPS
- Les composants choisis sur 21st.dev sont dans `docs/composants-21st/`, à adapter à notre style
- Vérifie la licence de chaque composant 21st.dev avant de l'ajouter

## Style

Palette retenue : **bleu pastel, rose et menthe**, la plus légère et la plus fraîche, assortie au logo. Un site doux, clair et agréable, sans couleur sombre en grande surface ni couleur criarde.

| Rôle | Couleur | Variable |
| --- | --- | --- |
| Fond de page | `#FAFCFE` | `background` |
| Surface, cartes | `#FFFFFF` | `card` |
| Texte principal | `#2F4258` | `foreground` |
| Texte secondaire | `#536477` | `muted-foreground` |
| Action principale (boutons) | `#B4D4EC`, texte `#2F4258` (6,6:1) | `primary` |
| Liens, focus, petits textes de couleur | `#3B6195` (5,4:1 sur le bleu pastel) | `accent-strong` |
| Bleu pastel, grandes zones douces | `#E1F0F9` | `sky` |
| Rose tendre, petites touches | `#F7D3D9` | `rose` |
| Rose très clair | `#FBE6EC` | `rose-soft` |
| Menthe, badges et détails | `#D9EFE5` | `mint` |
| Bordures | `#DDE6EF` | `border` |

- Pas de texte blanc sur les couleurs pastel : leur contraste est insuffisant.
- Le blanc et le bleu dominent. Le rose et la menthe restent des touches.
- Les tons pastel servent de fond, jamais de couleur de texte.
- Ne réserve pas le bleu aux hommes ni le rose aux femmes : les couleurs se mélangent partout.
- Police : Plus Jakarta Sans.
- Titre principal : 34 px sur mobile, 56 px au maximum sur ordinateur. Texte courant : 16 px. Rien sous 13 px.
- Arrondis variés selon l'élément : 8 à 10 px pour les boutons et les champs, 12 à 16 px pour les cartes, pilule pour les étiquettes.
- Un site qui ne « fait pas IA » : pas de taches de couleur floues, pas de dégradés décoratifs, pas d'icône étincelles, pas de pastille au-dessus de chaque titre, ombres légères, sur-titres sans majuscules forcées. Tout n'est pas une carte.
- Pas de dessins ni de personnages illustrés : de vraies photos (sous licence, ou générées puis signalées comme exemples). Les paires avant / après montrent la même personne (`docs/images-demo.md`).
- Déclare les couleurs une seule fois, en variables de thème. Aucune couleur en dur dans les pages.
- Animations discrètes et courtes, désactivées si l'utilisateur a réduit les animations.

## Responsive et qualité

- Conçois d'abord pour mobile, puis élargis. Vérifie à 360, 390, 768, 1024 et 1440 px.
- Aucun défilement horizontal de la page. Zones tactiles d'au moins 44 px.
- Contraste du texte d'au moins 4,5:1. Navigation possible au clavier. Textes alternatifs sur les images.
- Pages légères : images optimisées et chargées à la demande. Beaucoup d'utilisateurs auront une connexion mobile limitée.
- Écriture inclusive en français pour les personnes : client(e), professionnel(le), coiffeur(euse), inscrit(e), prévenu(e). Un coiffeur peut coiffer une femme, une coiffeuse un homme. Quand la forme devient lourde, reformuler (« la personne », « votre professionnel(le) »).
- Interface en français et en anglais. Aucun texte d'interface écrit en dur dans un composant : chaque texte va dans `src/i18n/dictionnaires/fr.ts`, puis dans `en.ts` (TypeScript signale une clé manquante).
- Adresses : le français sans préfixe (`/coiffures`), l'anglais sous `/en` (`/en/coiffures`). Les pages vivent dans `src/app/[lang]/`. Le choix de langue est géré par `src/proxy.ts`.
- Liens internes : `lien(langue, "/chemin")` côté serveur, `<LienLocal>` côté navigateur, pour garder la langue.
- Données d'exemple bilingues : champ `en` dans `src/data/`.

## Mode clair et mode sombre

- Le thème suit le réglage de l'appareil. Un bouton permet de le changer, et le choix est mémorisé dans le navigateur.
- Les couleurs du mode sombre sont déclarées une seule fois, dans `.dark` de `src/app/globals.css`. Contraste vérifié : 7:1 au moins pour le texte.
- Toujours utiliser les variables de thème (`bg-card`, `text-foreground`, `bg-sky`…) : elles changent toutes seules en mode sombre. Jamais de couleur en dur.
- Vérifier chaque nouvel écran dans les deux modes.

## Fonctions prévues

- **Prestations** : coiffure, barbier, manucure, pédicure, pose d'ongles et nail art, maquillage, microblading et sourcils, cils, soins du visage, épilation, massage (`src/data/services.ts`). Un professionnel en propose plusieurs.
- **Catalogue** : recherche d'une coiffure par son nom, avec photos. Plus tard : modèles d'ongles, maquillages, sourcils.
- **Essai** : la coiffure choisie posée sur la photo de la personne, avec un avant/après. Ensuite : ongles (photo des mains), maquillage et microblading (photo du visage). 2 essais gratuits, puis crédits payés par le client ou offerts par le professionnel.
- **Suggestions** : cinq modèles proposés selon le visage et les cheveux, et un bouton pour en voir d'autres.
- **Vitrine** : tous les professionnels de la beauté, avec leurs prestations, travaux, tarifs, avis, et s'ils se déplacent.
- **Prix** : montant de la main-d'œuvre par coiffure, « Prix fixe » ou « Discutable » selon des critères choisis par le professionnel. Mèches et déplacement affichés à part.
- **Demande** : « au salon près de chez moi » ou « à domicile ». La position du client sert à proposer les professionnels proches (et qui se déplacent, pour le domicile).
- **Notifications** : message WhatsApp générique depuis le numéro de Mostyle, avec un lien vers la demande ; e-mail en secours.
- **Chat** : discussion et proposition de prix. Informer que les messages sont conservés et consultables par l'équipe en cas de signalement, de litige ou d'alerte de sécurité.
- **Domicile, version 2** : identité vérifiée des deux côtés, confirmation de fin, bouton SOS, équipe joignable.
- **Dressing, version 3, en attente** : essai de vêtements, affiché « bientôt ».

## Règles à ne pas oublier

- Le résultat d'un essai est une simulation, et l'écran doit le dire.
- Les photos de visage et les pièces d'identité sont des données personnelles : consentement clair, conservation courte, deux traitements séparés.
- N'utilise pas de photos prises sur Google, Instagram ou Pinterest. Images sous licence, ou fournies avec l'accord écrit des personnes.
- Les profils, avis et prix d'exemple sont signalés comme tels et retirés avant l'ouverture au public.
- Montants en FCFA, sous la forme `10 000 FCFA`.
