# Identité visuelle

- `logo-original.png` : fichier source du logo (1254 × 1254 px, fond blanc cassé). Ne pas servir tel quel sur le site.

## Changer de logo

```bash
npm run logo -- chemin/vers/nouveau-logo.png
```

Cette commande copie le fichier comme nouvelle source, puis régénère toutes les versions ci-dessous. Elle rend le fond transparent et compresse les images.

| Fichier | Usage |
|---|---|
| `src/assets/brand/logo.png` | Logo complet (emblème + « Mostyle »), pour l'ouverture |
| `src/assets/brand/logo-mark.png` | Emblème seul, pour l'en-tête et les petits formats |
| `src/assets/brand/logo-texte.png` | Le nom « Mostyle », à côté de l'emblème dans l'en-tête |
| `src/app/icon.png` | Icône d'onglet du navigateur |
| `src/app/apple-icon.png` | Icône sur l'écran d'accueil iPhone |
| `public/icons/icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | Icônes d'installation (PWA, Android) |
| `src/app/opengraph-image.png`, `twitter-image.png` | Image de partage sur les réseaux sociaux |
