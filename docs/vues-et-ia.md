# Vues multiples et images par IA

Décidé le 8 décembre 2026 avec le porteur du projet.

## Le principe

Une coiffure ne se juge pas sur une seule photo de face. Chaque modèle et chaque essai se regardent sous **plusieurs angles** :

| Prestation | Vues | Pourquoi |
| --- | --- | --- |
| Coiffure, barbier | **5 vues** : face, profil gauche, profil droit, dos, dessus | Le volume, la nuque, les côtés et le dessus changent tout |
| Manucure, pose d'ongles | **1 vue** : une main | Une main suffit pour juger un modèle d'ongles |
| Pédicure | **1 vue** : un pied | |
| Maquillage, microblading, cils, soins | **1 vue** : le visage de face | |

La liste est dans `src/data/services.ts` (`vuesPour(service)`). La première vue est la photo principale, toujours obligatoire.

## Ce qui existe aujourd'hui

- **Visionneuse** (`src/components/vues/visionneuse-vues.tsx`) : une image et des pastilles « Face, Profil gauche, Profil droit, Dos, Dessus ». Une vue sans photo affiche « Vue à venir : cette vue sera générée par l'IA ».
- **Fiches du catalogue** : la photo actuelle sert de vue de face ; les quatre autres vues sont annoncées.
- **Réalisations des professionnels** (`/espace-pro/realisations`) : le professionnel envoie une photo par vue (la face obligatoire, les autres facultatives). Les photos sont réduites dans le téléphone, puis réencodées par le serveur, qui retire toutes les métadonnées, dont la position GPS. Elles sont rangées dans `stockage/realisations/`, hors du dossier public et hors de Git, et servies par `/medias/…`.
- **Base** : tables `realisation` et `realisation_vue` (une ligne par vue, avec la largeur et la hauteur).
- **Boutons « Présenter sur une cliente » et « Essayer sur moi »** : présents, ils annoncent l'essai par IA qui n'est pas encore branché.

## Ce qui sera remplacé

Les illustrations dessinées (portraits de la page d'accueil, de la démonstration et du catalogue) sont **provisoires**. Elles seront remplacées par des images **réalistes** :

1. **Modèles de référence générés par IA** : pour chaque coiffure du catalogue, un visage réaliste (et non un dessin) coiffé, vu sous les 5 angles. Mêmes personnes fictives d'un angle à l'autre, avec des couleurs de peau et des types de cheveux variés.
2. **Photos réelles** des professionnels partenaires (réalisations), avec l'accord écrit des personnes photographiées.

## L'essai par IA, plus tard

1. La personne donne son accord, puis prend une photo de face (ou de sa main, pour les ongles).
2. Elle choisit un modèle : une coiffure du catalogue, ou une réalisation d'un professionnel.
3. Le service d'IA produit le résultat :
   - coiffure : **5 vues** (face, deux profils, dos, dessus) ;
   - ongles : la main avec le modèle ;
   - maquillage, sourcils : le visage de face.
4. Le résultat s'affiche dans la même visionneuse, avec la mention « Simulation ».
5. Le professionnel peut lancer le même essai pour une cliente, à partir de ses réalisations, avec l'accord de la cliente. Les crédits sont alors à sa charge.

Règles : 2 essais gratuits, puis des crédits ; consentement avant tout envoi ; photo supprimée rapidement sauf choix contraire ; traitement séparé de la vérification d'identité. Choix du service d'IA : backlog PAR-02 et PAR-06 (qualité réaliste, prix raisonnable).
