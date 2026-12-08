# Ordre de réalisation

Une étape = une issue GitHub, une branche, plusieurs petits commits et une pull request.
Une étape est terminée quand elle est belle et utilisable sur mobile et ordinateur, sans bouton mort, et validée.

## Phase 1 : les interfaces et les premiers comptes

### 0. Préparation
- [x] Créer le projet Next.js avec TypeScript et Tailwind, sans écraser `CLAUDE.md` ni `ROADMAP.md`
- [x] Vérifier `.gitignore` et ajouter un README court
- [x] Premier commit et premier push

### 1. Base visuelle
- [x] Couleurs, police et tailles dans le thème
- [x] Boutons, champs, cartes, badges
- [x] En-tête, menu mobile et pied de page

### 2. Page d'accueil
Demande détaillée : `docs/prompts/01-landing-page.md`
- [x] En-tête avec Connexion et Inscription, pied de page
- [x] Première section et recherche
- [x] Coiffures homme et femme
- [x] Univers Homme, Femme et Vêtements (bientôt)
- [x] Essai rapide sans compte, en démonstration
- [x] Étapes, professionnels et questions fréquentes
- [x] Pages reliées, en version simple
- [x] Ouverture avec le logo
- [ ] Galerie 3D sur grand écran : reportée, cartes à la place (licence non vérifiée et poids, voir `docs/licences.md`)
- [x] Mode clair et mode sombre, choix de la langue (français, anglais)
- [ ] Validation de la page d'accueil

### 2 bis. Base locale et premiers comptes
Demandes détaillées : `docs/prompts/02-verifier-postgresql.md`, puis `docs/prompts/03-comptes-utilisateurs.md`
- [x] Vérifier PostgreSQL et créer la base locale (Docker, PostGIS : voir `docs/base-de-donnees.md`)
- [ ] Inscription, connexion et déconnexion
- [ ] Page de compte protégée

### 3. Catalogue des coiffures
- [ ] Grille, recherche et filtres
- [ ] État « aucun résultat », avec un lien vers les suggestions

### 4. Fiche d'une coiffure
- [ ] Photos, durée, entretien, fourchette de prix
- [ ] Boutons « Essayer » et « Trouver un professionnel »

### 5. Parcours d'essai, simulé
- [ ] Consentement, prise de photo ou import
- [ ] Attente, puis résultat avant/après avec la mention « simulation »
- [ ] Cinq suggestions et « Voir d'autres modèles »

### 6. Vitrine des professionnels
- [ ] Liste avec filtres : métier, quartier, prix
- [ ] Profil : travaux, tarifs de main-d'œuvre, critères, avis

### 7. Demande de prestation
- [ ] Formulaire : prestation, date, budget, chez le professionnel ou à domicile
- [ ] Récapitulatif et confirmation

### 8. Compléter les comptes
- [ ] Améliorer les écrans créés à l'étape 2 bis
- [ ] Vérification de l'adresse et mot de passe oublié, avec un service d'e-mail

### 9. Espace client
- [ ] Essais enregistrés, favoris, demandes, profil

### 10. Chat et négociation, simulés
- [ ] Liste des discussions et conversation
- [ ] « Proposer un prix », accepter, refuser, contre-proposer
- [ ] Message d'information sur la conservation des échanges

### 11. Espace professionnel
- [ ] Demandes reçues
- [ ] Gestion des travaux, des tarifs et des disponibilités

### 12. Espace administrateur
- [ ] Vérification des professionnels, signalements, catalogue

### 13. Finitions
- [ ] Pages légales, contact et erreur 404
- [ ] Installation sur le téléphone (PWA)
- [ ] Contrôle complet : mobile, accessibilité, vitesse

## En parallèle de la phase 1

- [ ] Réunir la banque d'images : liste de 40 coiffures, source, licence et accord pour chaque photo
- [ ] Tester 2 ou 3 services d'IA sur 10 coiffures, dès que la page d'accueil est prête
- [ ] Choisir le nom, vérifier les marques, puis réserver le domaine

## Phase 2 : faire fonctionner

- [ ] Étendre la base aux coiffures, profils et demandes
- [ ] Catalogue et profils réels
- [ ] Demandes, puis chat en direct
- [ ] Essai par IA, avec quota et plafond de dépense
- [ ] Acompte par paiement mobile

## Phase 3 : ouvrir au public

- [ ] Site officiel, domaine, sauvegardes et surveillance
- [ ] Validation juridique
- [ ] Pilote dans une ville, avec une vingtaine de professionnels

## Ensuite

- [ ] Prestations à domicile, avec vérification d'identité et alertes
- [ ] Dressing virtuel

## Rythme proposé

| Moment | Travail |
| --- | --- |
| Début de semaine | Choisir une étape et écrire son issue |
| Pendant la semaine | Construire élément par élément, un commit à chaque fois |
| Fin de semaine | Tester sur téléphone, corriger, fusionner, préparer l'étape suivante |

Tableau GitHub : `À faire`, `En cours`, `À vérifier`, `Terminé`. Une seule étape en cours à la fois.
