# ROADMAP — Mostyle

Vue d'ensemble des travaux. Le détail de chaque étape vit dans les issues GitHub ; la référence fonctionnelle est [docs/cadrage.md](docs/cadrage.md).

**Objectif de la version 1 :** prouver qu'une personne essaie une coiffure, puis réserve un professionnel.

Une seule étape en cours à la fois. Légende : ☐ à faire · ◐ en cours · ☑ terminé.

## Phase 1 — Interfaces, page par page

Toutes les pages avec des données d'exemple. Les boutons répondent, mais il n'y a ni base de données, ni IA, ni paiement.

| # | Étape | À construire | Terminé quand | État |
|---|---|---|---|---|
| 0 | Préparation | Dépôt Git, projet Next.js, README | Le projet démarre et le premier push est fait | ◐ |
| 1 | Base visuelle | Couleurs, police, boutons, champs, cartes, en-tête, menu mobile, pied de page | Chaque élément est propre sur téléphone et ordinateur | ☐ |
| 2 | Page d'accueil | Titre, recherche, avant/après, coiffures populaires, trois étapes, aperçu des professionnels | Tous les liens mènent quelque part | ☐ |
| 3 | Catalogue | Grille, recherche, filtres, cas « aucun résultat » | La recherche fonctionne sur les données d'exemple | ☐ |
| 4 | Fiche coiffure | Photos, durée, entretien, prix, boutons d'action | On passe du catalogue à la fiche, puis à l'essai | ☐ |
| 5 | Essai simulé | Consentement, photo, attente, avant/après, cinq suggestions | Le parcours complet se fait sans IA réelle | ☐ |
| 6 | Professionnels | Liste, filtres, profil, travaux, main-d'œuvre fixe ou discutable, avis | On trouve un professionnel et on lit ses prix | ☐ |
| 7 | Demande | Prestation, date, budget, salon ou domicile, récapitulatif | Le formulaire vérifie les champs et confirme l'envoi simulé | ☐ |
| 8 | Inscription et connexion | Choix client ou professionnel, connexion, mot de passe oublié | Les écrans et les messages d'erreur sont prêts | ☐ |
| 9 | Espace client | Essais enregistrés, favoris, demandes, profil | Toutes les rubriques sont accessibles | ☐ |
| 10 | Chat simulé | Discussions, proposition de prix, accord, refus, contre-proposition | Une négociation complète peut être jouée | ☐ |
| 11 | Espace professionnel | Demandes, travaux, tarifs, disponibilités | Le professionnel peut modifier ses données d'exemple | ☐ |
| 12 | Espace administrateur | Vérifications, signalements, catalogue | Chaque action donne un résultat visible | ☐ |
| 13 | Finitions | Pages légales, erreur 404, installation sur téléphone, contrôle qualité | Le site est vérifié de 360 à 1440 px | ☐ |

## Travaux en parallèle

- ☐ **Banque d'images** : une quarantaine de coiffures, hommes et femmes, avec droits (licence, accord écrit des modèles ou images générées).
- ☐ **Test des IA** (dès que la page d'accueil est prête) : 2 ou 3 services, 10 coiffures, 10 volontaires aux cheveux variés. On continue si au moins 7 résultats sur 10 sont jugés crédibles.
- ☐ **Terrain** : 10 professionnels et 10 clients à Douala ou Yaoundé, sur les prix, la commission et le domicile.
- ☐ **Nom et domaine** : vérifier Mostyle (domaine .com et .cm, réseaux sociaux, marque à l'OAPI).
- ☐ **Questions juridiques** : loi n° 2024/017 (données personnelles, transfert à l'étranger), RGPD, conditions d'exercice des métiers, procédure de remise aux autorités.

## Phase 2 — Faire fonctionner

Base de données, comptes, vrais profils, demandes, chat en direct, essai par IA (avec quota), paiement mobile (acompte).

## Phase 3 — Ouvrir au public

Site officiel (OVHcloud), domaine, sauvegardes chiffrées chaque nuit, alerte si le site tombe, validation juridique, une vingtaine de vrais profils, pilote dans une ville.

## Ensuite

1. **Domicile sécurisé** (version 2) : vérification d'identité des deux côtés, adresse protégée, contact de confiance, confirmation de fin, bouton SOS, permanence humaine, abonnement Pro et agenda.
2. **Dressing virtuel** (version 3) : essai de vêtements sur une photo du corps entier, conseils de style, boutiques partenaires.

## À décider

- Douala ou Yaoundé pour le pilote ?
- Qui travaille sur le projet, et qui est présent au Cameroun ?
- Qui répond aux alertes quand le domicile ouvre, et à quelles heures ?
- Quel budget mensuel maximum pour l'IA ?
- Quelle structure juridique pour encaisser les paiements mobiles ?
- Quelle date pour la première démonstration ?
