# Mostyle

Application web installable (PWA) pour essayer une coiffure sur sa photo, puis réserver un professionnel de la beauté (coiffure, barbier, manucure, esthétique), en salon ou à domicile. Lancement prévu au Cameroun.

## Lancer le site en local

```bash
npm install      # la première fois
npm run dev      # puis ouvrir http://localhost:3000
```

Autres commandes : `npm run lint`, `npm run typecheck`, `npm run build`.

Base de données locale (Docker) : `npm run db:preparer`, `npm run db:start`, puis `npm run db:check`. Détails dans [docs/base-de-donnees.md](docs/base-de-donnees.md).

## Langues et thème

- Français : http://localhost:3000 · Anglais : http://localhost:3000/en
- Textes de l'interface : `src/i18n/dictionnaires/` (`fr.ts`, `en.ts`).
- Mode clair ou sombre : bouton dans l'en-tête (ou dans le menu sur téléphone). Par défaut, le réglage de l'appareil.

## Documents

- [CLAUDE.md](CLAUDE.md) : règles de travail (style, qualité, sécurité).
- [ROADMAP.md](ROADMAP.md) : étapes et avancement.
- [Fiche de cadrage](docs/cadrage.md) : projet, faisabilité, coûts, risques.
- [Licences](docs/licences.md) et [images](docs/images.md).

## État

Phase 1 : interfaces avec des données d'exemple. Pas encore de base de données, d'IA ni de paiement.
