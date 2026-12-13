# Base de données locale

PostgreSQL 18 avec PostGIS 3.6, dans un conteneur Docker réservé à Mostyle (`mostyle-db`).
Elle sert seulement au développement, sur cet ordinateur.

## Ce qui est en place

| Élément | Valeur |
| --- | --- |
| Conteneur | `mostyle-db` (image `postgis/postgis:18-3.6`) |
| Adresse | `127.0.0.1:5432`, accessible seulement depuis cet ordinateur |
| Base de développement | `mostyle_dev`, avec PostGIS |
| Base temporaire des migrations | `mostyle_shadow` (utilisée par Prisma pour tester les migrations) |
| Utilisateur du projet | `mostyle`, sans droits d'administrateur, propriétaire de ces deux bases seulement |
| Administrateur du conteneur | `mostyle_admin`, utilisé seulement à la création |
| Données | volume Docker `mostyle-db-donnees` (conservé quand le conteneur s'arrête) |
| Mots de passe | générés au hasard dans `.env.local`, ignoré par Git, jamais affichés |

L'utilisateur `mostyle` ne peut pas se connecter aux autres bases, créer de base ni créer d'utilisateur.
Les autres conteneurs de l'ordinateur (portainer, n8n…) ne sont pas concernés.

## Commandes

| Commande | Effet |
| --- | --- |
| `npm run db:preparer` | Crée les mots de passe dans `.env.local` s'ils manquent. Ne modifie jamais une valeur existante. |
| `npm run db:start` | Démarre la base et attend qu'elle soit prête. La première fois, crée l'utilisateur et les bases. |
| `npm run db:check` | Vérifie la connexion : version, base, utilisateur, PostGIS. |
| `npm run db:stop` | Arrête la base. Les données sont conservées. |
| `npm run db:logs` | Affiche les derniers messages de la base. |
| `npm run db:sauvegarder` | Sauvegarde `mostyle_dev` dans `sauvegardes/` (ignoré par Git). |

La base redémarre toute seule avec Docker, sauf si on l'a arrêtée avec `npm run db:stop`.

## Tables et migrations

Le schéma est dans `prisma/schema.prisma`, les migrations dans `prisma/migrations/`.

| Commande | Effet |
| --- | --- |
| `npm run db:migrer` | Applique les migrations en attente, puis régénère le client Prisma. |
| `npm run demo:creer` | Crée (ou recrée) les comptes de démonstration et une conversation d'exemple. |
| `npm run demo:supprimer` | Supprime tous les comptes de démonstration. |

Comptes de démonstration (mot de passe `12345678`, **à supprimer avant l'ouverture**) : `client@gmail.com`, `professionnel@gmail.com`, `admin@gmail.com`. Ils sont écrits directement en base, car leur mot de passe ne respecte pas les règles du site.

Les photos envoyées par les professionnels sont dans `stockage/realisations/`, ignoré par Git. Pensez à le sauvegarder avec la base.

Les photos d'essai sont dans `stockage/essais/<compte>/`, en WebP sans métadonnées, visibles seulement par leur propriétaire. Sans accord de présentation, un essai est supprimé 30 jours après sa création (ou après le refus). Le site fait ce nettoyage quand la personne ouvre ses essais ; sur le serveur, lancez aussi `npm run essais:purger` une fois par jour. La table `consentement` garde la trace de chaque accord donné ou retiré.

## Première installation sur un autre ordinateur

```bash
npm install
npm run db:preparer
npm run db:start
npm run db:migrer
npm run db:check
npm run demo:creer
```

## Restaurer une sauvegarde

Attention : cela remplace le contenu actuel de `mostyle_dev`.

```bash
docker exec -i mostyle-db pg_restore -U mostyle -d mostyle_dev --clean --if-exists < sauvegardes/<fichier>.dump
```

## Repartir de zéro

À ne faire qu'en connaissance de cause : **toutes les données locales sont perdues.**

```bash
docker compose --env-file .env.local down --volumes
npm run db:start
```

Le script `docker/postgres/init/10-mostyle.sh` ne s'exécute qu'à la création du volume.
Si on change `MOSTYLE_DB_PASSWORD` dans `.env.local` après coup, il faut aussi le changer dans la base.

## Sécurité

- Aucun mot de passe dans Git : `.env.local` et `sauvegardes/` sont ignorés. `.env.example` ne contient que des valeurs fictives.
- La base n'écoute que sur `127.0.0.1` : elle n'est pas visible depuis le réseau.
- Cette configuration est faite pour le développement. Le serveur de production (VPS) aura sa propre configuration, avec des sauvegardes automatiques.
