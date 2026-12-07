# Prompt 2 : vérifier et préparer PostgreSQL

La landing page est validée. Prépare maintenant une base PostgreSQL locale pour le développement. Ne crée pas encore les comptes utilisateurs.

## Partie A : vérifier sans rien modifier

1. Lis `CLAUDE.md`, `ROADMAP.md` et la configuration actuelle du projet.
2. Vérifie :
   - la version d'Ubuntu ;
   - la présence du client `psql` et d'un serveur PostgreSQL ;
   - la version, l'état du service et le port utilisé ;
   - la présence de Docker et de Docker Compose ;
   - l'occupation du port 5432 ;
   - l'existence éventuelle d'une base `most_beauty_dev` ;
   - les fichiers `.env` et leur exclusion de Git, sans jamais afficher leurs valeurs.
3. Présente un tableau : élément, état, action conseillée.
4. Recommande une seule méthode :
   - PostgreSQL déjà installé et fonctionnel : l'utiliser ;
   - sinon, Docker s'il fonctionne déjà ;
   - sinon, l'installation de PostgreSQL avec les paquets Ubuntu.
5. Donne les commandes exactes et leur effet. Les commandes `sudo`, je les tape moi-même dans le terminal.

Arrête-toi et attends mon accord. Ne supprime, n'arrête et ne remplace aucune base ni aucun service existant.

## Partie B : créer la base, après mon accord

1. Crée un utilisateur PostgreSQL réservé au projet, sans droits d'administrateur.
2. Crée la base `most_beauty_dev`, accessible seulement depuis mon ordinateur. Donne à cet utilisateur les droits nécessaires à cette base. Prévois la base temporaire utilisée par les migrations, sans lui donner de droits sur les autres bases.
3. Génère un mot de passe fort localement. Ne l'affiche pas dans la conversation, dans Git ou dans les journaux. Écris la connexion dans `.env.local`.
4. Ajoute `.env.example` avec des valeurs fictives.
5. Ajoute une commande `npm run db:check` qui vérifie la connexion et affiche seulement la version, le nom de la base et le résultat.
6. Explique dans `docs/base-de-donnees.md` comment démarrer, arrêter, vérifier et sauvegarder la base.

Vérifie qu'aucun secret n'est suivi par Git. Travaille sur `feat/base-locale`, avec de petits commits, puis ouvre une pull request. Attends mon accord avant de passer aux comptes.
