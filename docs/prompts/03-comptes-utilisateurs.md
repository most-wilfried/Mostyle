# Prompt 3 : premiers comptes utilisateurs

La base locale est validée. Ajoute maintenant l'inscription et la connexion, en commençant petit.

## Avant de coder

1. Lis `CLAUDE.md`, `docs/acteurs-et-roles.md`, `docs/base-de-donnees.md` et les pages `/connexion` et `/inscription`.
2. Lance `npm run db:check`.
3. Lis la documentation officielle actuelle de Better Auth pour Next.js, Prisma et PostgreSQL.
4. Utilise Prisma 7 pour `prisma`, `@prisma/client` et `@prisma/adapter-pg` : l'adaptateur Better Auth ne prend pas encore en charge Prisma 8. Vérifie que c'est toujours le cas et fixe des versions compatibles.
5. Propose le schéma et le parcours, puis attends mon accord.

## Première version

- Inscription avec nom, numéro de téléphone, adresse e-mail et mot de passe, puis connexion et déconnexion.
- Le numéro de téléphone est obligatoire et mis en avant. Il est enregistré au format international (`+237…` par défaut) et validé côté serveur. La connexion se fait par e-mail et mot de passe ; la connexion par code SMS viendra avec un vrai service d'envoi de SMS.
- Choix **Client** ou **Professionnel**. Le rôle administrateur ne peut jamais être choisi dans un formulaire ni envoyé par le navigateur.
- Tables d'authentification générées selon la documentation, plus un profil avec le type de compte, le téléphone, la ville facultative et les dates.
- Un professionnel nouvellement inscrit a l'état « À vérifier ». Aucune pièce d'identité n'est demandée à cette étape.
- Le profil professionnel enregistre : les prestations cochées (plusieurs, liste de `src/data/services.ts`, au moins une), le déplacement (`salon`, `domicile` ou `les-deux`), la ville et le quartier. La position précise (PostGIS) viendra avec la recherche réelle par proximité.
- Une page `/compte` protégée côté serveur affiche le nom, l'adresse e-mail et le type de compte.
- L'en-tête affiche Connexion et Inscription, ou Mon compte et Déconnexion.

Ne crée pas encore les réservations, le chat, les paiements ou les essais par IA dans la base.

## Sécurité

- Laisse Better Auth gérer les mots de passe et les sessions. N'écris pas ton propre chiffrement.
- Valide toutes les entrées côté serveur.
- Garde les protections contre les requêtes falsifiées et limite les tentatives de connexion.
- Utilise des messages d'erreur qui ne révèlent pas si une adresse possède un compte.
- Garde les secrets dans `.env.local` et charge explicitement ce fichier pour les commandes Prisma.
- Ne prétends pas qu'un e-mail a été envoyé. La vérification d'adresse et la récupération du mot de passe seront ajoutées avec un vrai service d'e-mail, avant toute ouverture au public.

## Migrations et essais

- Crée une migration Prisma versionnée et montre-moi son contenu avant de l'appliquer.
- N'utilise jamais une commande qui réinitialise ou vide la base sans mon accord explicite.
- Teste : inscription valide, adresse déjà utilisée, mauvais mot de passe, connexion, déconnexion, page protégée et tentative de s'attribuer le rôle administrateur.
- Utilise des comptes de test clairement fictifs.

Garde la landing page et la démonstration accessibles sans compte. Travaille sur `feat/comptes`, fais de petits commits, ouvre une pull request et termine par un compte rendu. Ne fusionne pas sans mon accord.
