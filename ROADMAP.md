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
- [x] Univers beauté : six cartes de trois photos (coiffures homme et femme, ongles, visage, soins du visage et épilation, massage) ; la partie Vêtements est retirée du site
- [x] Essai rapide sans compte, en démonstration
- [x] Étapes, professionnels et questions fréquentes
- [x] Pages reliées, en version simple
- [x] Ouverture avec le logo
- [ ] Galerie 3D sur grand écran : reportée, cartes à la place (licence non vérifiée et poids, voir `docs/licences.md`)
- [x] Mode clair et mode sombre, choix de la langue (français, anglais)
- [x] Style qui ne « fait pas IA » : vraies photos, avant / après avec la même personne, plus de dessins ni de dégradés, titres sobres
- [x] Écriture inclusive : client(e), professionnel(le), coiffeur(euse)
- [ ] Validation de la page d'accueil

### 2 ter. Toutes les prestations de beauté
- [x] Liste des prestations et profils d'exemple multi-services
- [x] Accueil : section « Toutes les prestations », types d'essai à venir
- [x] Professionnels : salon proche ou domicile, position, demande simulée
- [x] Inscription : téléphone, prestations multiples, déplacement, ville et quartier

### 2 bis. Base locale et premiers comptes
Demandes détaillées : `docs/prompts/02-verifier-postgresql.md`, puis `docs/prompts/03-comptes-utilisateurs.md`
- [x] Vérifier PostgreSQL et créer la base locale (Docker, PostGIS : voir `docs/base-de-donnees.md`)
- [x] Inscription, connexion et déconnexion (Better Auth, Prisma 7)
- [x] Espaces protégés selon le rôle : client, professionnel, administrateur
- [x] Comptes de démonstration (`npm run demo:creer`, à supprimer avant l'ouverture)
- [x] Messagerie locale : conversations, messages lus, rendez-vous (proposer, confirmer, refuser, annuler, terminer), rappels
- [x] Suggestions selon le genre du client
- [x] Catalogue de réalisations des professionnels, photos par vue (5 vues pour la coiffure)
- [x] Visionneuse multi-vues sur les fiches (vues manquantes annoncées pour l'IA, voir `docs/vues-et-ia.md`)
- [x] Notifications gratuites : navigateur (Web Push), cloche des non-lus ; WhatsApp simulé (payant), e-mail à configurer
- [x] Profil professionnel : photo, présentation, tarifs par prestation (fixe ou discutable, critères, mèches à part), horaires, frais de déplacement, complétude
- [x] Spécialités par prestation (tresses, locks, dégradés, gel, microblading…), à l'inscription et dans le profil ; « Trouver un(e) professionnel(le) » depuis une coiffure montre d'abord les spécialistes
- [x] Page « Mon compte » (tous les rôles) : informations modifiables, mot de passe, accès rapides
- [x] Assistant d'aide sur toutes les pages (base de questions, sans IA payante)
- [x] « J'aime » sur les coiffures : les plus aimées en premier (accueil et catalogue)
- [x] Commentaires sur les profils (pros et clients, après un échange), notes de 1 à 5, signalement traité par l'administrateur
- [x] Photos et liens cliquables dans la messagerie (photos visibles des seuls participants)

### 3. Catalogue des coiffures
- [x] Grille, recherche et filtres
- [x] État « aucun résultat », avec un lien vers les suggestions
- [ ] Photos des 21 coiffures qui n'en ont pas encore

### 4. Fiche d'une coiffure
- [x] Photos, durée, entretien, fourchette de prix
- [x] Boutons « Essayer » et « Trouver un professionnel »

### 5. Parcours d'essai, simulé
- [x] Consentement (18 ans ou plus, usage des photos), photos converties en WebP sans métadonnées
- [x] Photos prises en direct dans la page, sans galerie : face obligatoire, puis profils, dessus et arrière si possible ; repère par vue, photo trop sombre refusée, appareil photo du téléphone en secours
- [x] Consigne de retouche plus franche, vérification du résultat (aucune image montrée si la coiffure ne se reconnaît pas), message quand le budget du mois est atteint
- [x] Rendu de chaque vue au choix (« Ma photo de face » ou « Toutes mes photos ») : face d'abord, puis les autres à partir d'elle, chaque vue vérifiée
- [x] Questions avant l'essai : garder sa barbe ou la tailler comme le modèle, garder son contour ou le refaire
- [x] Retouche avec Nano Banana Pro par défaut ; raccord du front progressif, yeux, nez et bouche toujours d'origine
- [x] Nouvel écran d'attente (anneau lumineux, lettres, étapes)
- [ ] Vues des coiffures du catalogue (photos de profil et de dessus des modèles)
- [x] Résultat avec la mention « Simulation » (photo à côté du modèle, en attendant le vrai rendu)
- [x] Question « Pouvons-nous utiliser cet essai pour présenter les coiffures ? » : oui = gardé, non = supprimé après 30 jours ou tout de suite
- [x] Page « Mes essais » : changer d'avis, supprimer
- [x] Essais gratuits par domaine (2 pour la coiffure, 3 pour les ongles), une seule fois à l'ouverture du compte ; ensuite payant, et l'essai sur plusieurs vues toujours payant (prix d'exemple : 300, 1 000 et 200 FCFA) ; paiement simulé pour les comptes de test, bloqué pour les autres tant que le paiement en ligne n'existe pas
- [x] Changer la couleur du modèle (couleurs courantes ou palette), coiffure et ongles
- [x] Importer son propre modèle (coiffure ou ongles) s'il n'est pas sur la plateforme
- [x] « Mes essais » visible dans la barre, essais rangés par section (coiffure, ongles, maquillage)
- [x] Liens vérifiés pour les visiteurs, client(e)s, professionnel(le)s et l'équipe ; « Essayer » mène au vrai essai, « Essayer sur moi » part de la réalisation choisie
- [x] Cartes vides retirées (vues sans photo, tarifs et horaires vides, carte vêtements)
- [ ] Galerie publique des essais partagés, avec l'accord de la personne
- [x] Paiement des essais par tout le monde : crédits d'essai rechargés en Mobile Money (page /credits), débités à chaque essai payant, rendus en cas d'échec
- [ ] Essais offerts par un(e) professionnel(le), primes
- [ ] Cinq suggestions et « Voir d'autres modèles »

### 6. Vitrine des professionnels
- [x] Liste avec filtres : prestation, salon ou domicile, distance (données d'exemple)
- [ ] Filtres par quartier et par prix
- [x] Profil : travaux, tarifs de main-d'œuvre, critères, avis

### 7. Demande de prestation
- [x] Formulaire depuis la page du ou de la pro : prestation, type, modèle du catalogue, jour et moment, salon ou domicile (quartier), budget, photo du modèle, message
- [x] Écran « Demande envoyée », la personne pro est prévenue ; la demande arrive aussi dans la discussion
- [x] Récapitulatif à vérifier avant l'envoi

### 8. Compléter les comptes
- [ ] Améliorer les écrans créés à l'étape 2 bis
- [x] Vérification de l'adresse par un code à 6 chiffres, mot de passe oublié, changement d'adresse, e-mails de notification (Brevo) avec nom, prestation et date, réglage des e-mails dans Mon compte
- [x] Connexion avec Google (compte client(e), téléphone et accord demandés ensuite ; refusée pour les administrateurs) — branchée dès que les clés Google sont dans .env.local
- [x] « Je ne suis pas un robot » (Cloudflare Turnstile) sur la connexion, l'inscription et le mot de passe oublié — actif dès que les clés sont dans .env.local

### 9. Espace client
- [x] « Mes demandes » : statut de chaque demande, annulation
- [ ] Essais enregistrés (fait : « Mes essais »), favoris, profil

### 10. Chat et négociation, simulés
- [x] Liste des discussions et conversation
- [x] « Proposer un prix », accepter, refuser, contre-proposer (prix, jour, heure), avec les repères de prix (tarifs, budget de la demande)
- [x] Message d'information sur la conservation des échanges

### 11. Espace professionnel
- [x] Demandes reçues : nouvelles, en discussion, confirmées, fermées ; répondre ou refuser
- [x] Gestion des travaux, des tarifs et des disponibilités : horaires, absences (aucun rendez-vous possible pendant une absence ni sur un créneau déjà confirmé)

### 12. Espace administrateur
- [x] Tableau de bord : chiffres clés comparés à la période d'avant, courbes sur 7, 30, 90 jours ou 12 mois (visites, affluence par heure, inscriptions, essais, coût), pages vues, sources, appareils
- [x] Mesure d'audience maison, sans cookie ni adresse IP
- [x] Menu admin : vue d'ensemble, professionnel(le)s, utilisateurs (recherche), avis et signalements, notifications
- [x] Protection renforcée : code à 6 chiffres (Google Authenticator) obligatoire, 10 codes de secours, session coupée après 2 h d'inactivité, journal des actions
- [x] Gestion des comptes : liste par section (administrateurs, professionnel(le)s, client(e)s), ajout, modification sans voir le mot de passe, changement du mot de passe d'un administrateur, suppression confirmée
- [x] Dossier de vérification des professionnel(le)s (pièce, verso, photo tenant la pièce, accord, effacement 30 jours après la décision), discussion avec l'équipe, complément, validation ou refus, attestation PDF avec code QR et page publique de vérification
- [ ] Catalogue

### 13. Finitions
- [x] Pages légales, contact et erreur 404 (informations légales à fournir)
- [x] Installation sur le téléphone (PWA) : bouton « Installer l'application » (Android, ordinateur, explication sur iPhone), raccourcis, page hors connexion, cache des seuls fichiers publics
- [ ] Contrôle complet : mobile, accessibilité, vitesse

## En parallèle de la phase 1

- [ ] Réunir la banque d'images : liste de 40 coiffures, source, licence et accord pour chaque photo
- [ ] Tester 2 ou 3 services d'IA sur 10 coiffures, dès que la page d'accueil est prête
- [ ] Comparer les IA pour les ongles, le maquillage et le microblading : qualité et prix
- [ ] Choisir le nom, vérifier les marques, puis réserver le domaine

## Phase 2 : faire fonctionner

- [ ] Étendre la base aux coiffures, profils et demandes
- [ ] Catalogue et profils réels
- [x] Recherche par proximité dans la base (PostGIS) : 55 quartiers de Douala et Yaoundé, position du pro (quartier ou GPS arrondi), zone de déplacement à domicile, tri par distance, position du client arrondie à 1 km et jamais enregistrée
- [ ] Demandes, puis chat en direct
- [x] Notifications : e-mail et navigateur, tout passe par la messagerie interne ; numéros masqués jusqu'au rendez-vous confirmé ; SMS (téléphone passerelle Orange/MTN) et WhatsApp prêts mais éteints, avec accord de la personne (docs/notifications.md)
- [ ] Brancher le SMS ou WhatsApp le moment venu (téléphone et SIM, ou compte Meta)
- [ ] Essai par IA, avec quota et plafond de dépense (fondations faites : tables, consentements, quotas, suppression automatique)
- [x] Paiement Mobile Money (MTN, Orange) : mise en avant payante des pros, crédits d'essai pour tous, prestataire simulé puis Fapshi en mode test (docs/paiements.md)
- [ ] Brancher les clés Fapshi (test, puis réelles à l'ouverture) ; carte bancaire quand Mostyle sera une entreprise
- [ ] Acompte par paiement mobile (garder l'argent d'un client pour un pro : cadre légal à vérifier)

## Phase 3 : ouvrir au public

- [ ] Site officiel, domaine, sauvegardes et surveillance
- [ ] Validation juridique
- [ ] Pilote dans une ville, avec une vingtaine de professionnels

## Ensuite

- [ ] Prestations à domicile, avec vérification d'identité et alertes
- [x] Essai d'ongles : photo de la main en direct, 10 modèles d'exemple, seuls les ongles repeints (FLUX Pro Fill), vérification du résultat
- [x] Ongles : une main, les deux mains sur une photo, ou deux prises (gauche et droite)
- [x] Photos sous licence des modèles d'ongles (15 modèles, Unsplash)
- [x] Page publique « Ongles » et carte Ongles sur l'accueil ; prestations reliées à leurs modèles
- [x] Pages publiques Maquillage (8 modèles), Sourcils (6) et Cils (5), photos Pixabay sous licence ; chaque modèle mène aux spécialistes, essai annoncé « bientôt »
- [x] Accueil : sections « à découvrir » pour les ongles (avec la pédicure), le visage (maquillage, sourcils, cils) et les soins sans essai (soins du visage, épilation, massage, photos Pixabay) qui mènent aux professionnel(le)s
- [ ] Essai de maquillage, puis de microblading
- [ ] Dressing virtuel : retiré du site (page, carte et aide), à reprendre plus tard

## Rythme proposé

| Moment | Travail |
| --- | --- |
| Début de semaine | Choisir une étape et écrire son issue |
| Pendant la semaine | Construire élément par élément, un commit à chaque fois |
| Fin de semaine | Tester sur téléphone, corriger, fusionner, préparer l'étape suivante |

Tableau GitHub : `À faire`, `En cours`, `À vérifier`, `Terminé`. Une seule étape en cours à la fois.
