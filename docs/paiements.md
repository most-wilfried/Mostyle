# Paiements Mobile Money

Décidé le 23 décembre 2026 avec le porteur du projet.

## Ce qui est payé aujourd'hui

**La mise en avant des professionnel(le)s** : le pro paie Mostyle, et son profil passe devant dans la recherche pendant 7 ou 30 jours, avec la mention « Mis en avant ». Les prix (1 000 et 3 000 FCFA) sont des **exemples**, à fixer avant l'ouverture : `src/data/offres.ts`.

**Les crédits d'essai, pour tout le monde** (client(e)s comme pros) : la personne recharge 1 000, 2 500 ou 5 000 FCFA sur la page `/credits` (aussi depuis « Mon compte »). Le solde est gardé en FCFA (`soldeEssais` sur l'utilisateur).

- Un essai payant (plus d'essai gratuit, ou essai sur toutes les photos) est débité de ce solde, d'un seul coup et sans pouvoir passer sous zéro (`src/lib/essais.ts`).
- Solde trop bas : le formulaire d'essai propose « Recharger mes crédits » dans un nouvel onglet, puis « J'ai rechargé ». Les photos prises restent dans l'onglet de l'essai.
- Un essai payé reçoit le vrai rendu, dans la limite du plafond de dépense du mois (`RENDU_PLAFOND_DOLLARS`). Si le rendu n'est pas disponible (clé absente ou plafond atteint), **rien n'est débité** et un message le dit.
- Les crédits sont **rendus** si l'essai ne donne pas d'image (coiffure irréalisable, échec, enregistrement raté).
- Les essais gratuits des vrais comptes restent simulés pour l'instant. Les comptes de test (`RENDU_COMPTES_TEST`) passent sans débit.
- Prix des essais (exemples) : `src/lib/prix-essais.ts`. Montants des recharges : `src/data/offres.ts`.

L'**acompte** d'un client pour un pro viendra plus tard. Garder l'argent d'une personne pour le compte d'une autre est une activité encadrée (établissement de paiement) : à vérifier avec un juriste avant de la proposer.

## Le prestataire choisi : Fapshi

Pourquoi : il accepte un **particulier** (Mostyle n'est pas encore une entreprise), ses **prix sont publiés** (3 % par paiement, retrait gratuit), il gère MTN Mobile Money et Orange Money, et on n'a pas trouvé d'avis négatif. Il ne prend pas la carte bancaire.

Comparatif fait le 23 décembre 2026 (Fapshi, CinetPay, Notch Pay, Monetbil, Flutterwave…) : voir la conversation et les sources de Paymap. Aucun agrégateur n'avait d'agrément camerounais confirmé : **à vérifier avant l'ouverture au public**. Plus tard, quand Mostyle sera une entreprise et aura du volume : API directes de MTN et d'Orange, et carte bancaire.

- Inscription : https://dashboard.fapshi.com/auth/signup
- Documentation : https://docs.fapshi.com

## Comment ça marche

1. Le pro choisit une offre dans **Espace pro → Mise en avant** (`/espace-pro/mise-en-avant`).
2. Le serveur crée une ligne dans la table `paiement`, puis demande un lien de paiement à Fapshi (`initiate-pay`).
3. Le pro paie sur la page de Fapshi (MTN ou Orange), puis revient sur `/paiement/[id]`.
4. Le serveur **redemande l'état à Fapshi** (`payment-status`), sans se fier à l'adresse de retour. Tant que c'est « en attente », la page se met à jour toute seule.
5. Fapshi prévient aussi le serveur par **webhook** (`POST /api/paiements/fapshi`). Le secret reçu dans l'en-tête `x-wh-secret` doit correspondre à `FAPSHI_WEBHOOK_SECRET`. L'état est là aussi redemandé à Fapshi.
6. Paiement réussi : la mise en avant est prolongée **une seule fois**, même si le retour et le webhook arrivent en même temps (colonne `applique`). Une mise en avant en cours est prolongée à partir de sa fin.

Code : `src/lib/paiements.ts` (une seule « prise » pour tous les prestataires), `src/app/actions/paiements.ts`, `src/app/api/paiements/fapshi/route.ts`.

## Mode simulé (aujourd'hui)

Sans réglage, `MOSTYLE_PAIEMENT=simule` : la page `/paiement/simule/[id]` remplace celle de Fapshi. On y choisit MTN ou Orange, puis « Simuler un paiement réussi » ou « Simuler un échec ». **Aucun argent ne circule.** Cette page n'existe plus dès qu'un vrai prestataire est actif.

## Brancher Fapshi en mode test

1. Créer le compte sur Fapshi, et faire vérifier la pièce d'identité (nécessaire même pour le mode test).
2. Dans le tableau de bord : **Developers → New Service**. Onglet **Sandbox** : relever `apiuser` et `apikey`.
3. Dans le même service, définir l'**adresse du webhook** et un **secret** (une longue phrase au hasard). L'adresse doit être en https et joignable depuis Internet : ce sera possible une fois le site en ligne. En local, la page de retour suffit (elle redemande l'état à Fapshi).
4. Dans `.env.local`, **jamais dans la conversation ni dans Git** :
   ```
   MOSTYLE_PAIEMENT=fapshi
   FAPSHI_URL=https://sandbox.fapshi.com
   FAPSHI_API_USER=…
   FAPSHI_API_KEY=…
   FAPSHI_WEBHOOK_SECRET=…
   ```
5. Relancer le serveur. Numéros de test Fapshi : succès MTN `670000000`, succès Orange `690000000`, échec MTN `670000001`, échec Orange `690000001`.

## Passer en réel (à l'ouverture)

- Onglet **Live** du service : nouvelles clés (la clé live ne s'affiche qu'une fois), `FAPSHI_URL=https://live.fapshi.com`.
- Faire les premiers paiements réels avec de petites sommes, et retirer l'argent souvent.
- Vérifier l'agrément de Fapshi, et ajouter les conditions de vente (prix, durée, pas de remboursement après mise en avant commencée…) aux conditions d'utilisation.

## Limites connues de Fapshi

- Montant minimum : 100 FCFA. Le lien de paiement expire après 24 heures.
- Un paiement échoué ne donne pas de motif.
- Pas de nouvel envoi automatique du webhook : la page de retour fait la même vérification.
- Pas d'API de remboursement (il faut passer par un envoi d'argent, « payout »).
