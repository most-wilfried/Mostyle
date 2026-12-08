# Notifications WhatsApp et e-mail

Décidé le 8 décembre 2026 avec le porteur du projet.

## Quand une notification part

| Événement | Qui est prévenu | Modèle |
| --- | --- | --- |
| Un client propose un rendez-vous (par exemple après « Je veux cette réalisation ») | Le professionnel | `nouvelle_demande` |
| Un professionnel propose un rendez-vous | Le client | `rdv_propose` |
| Un rendez-vous est confirmé | Celui qui l'avait proposé | `rdv_confirme` |
| Un nouveau message arrive | L'autre personne, **au plus une fois par demi-heure** | `nouveau_message` |

Chaque notification part :

1. **par WhatsApp**, depuis le numéro de Mostyle (`MOSTYLE_WHATSAPP_NUMERO` dans `.env.local`), vers le numéro donné à l'inscription ;
2. **par e-mail**, à l'adresse du compte, en secours.

Le message est générique. Il ne contient ni le numéro ni le nom du client, seulement un lien vers la messagerie. Exemple :

> Bonjour Kévin, vous avez reçu une nouvelle demande de rendez-vous sur Mostyle. Consultez votre messagerie : https://…/messages/…

Le code est dans `src/lib/notifications.ts`. L'envoi se fait après la réponse (`after()` de Next.js) : une panne de WhatsApp ou de l'e-mail ne bloque jamais la messagerie.

## Aujourd'hui : mode simulé

Tant que les clés ne sont pas dans `.env.local`, rien ne part. Chaque notification est enregistrée avec l'état « Simulée » dans la table `notification`, et visible dans l'administration (`/admin`, « Dernières notifications »). Le numéro et l'adresse y sont masqués.

## Pourquoi le numéro n'est pas dans le code

Le dépôt GitHub est **public**. Un numéro écrit dans le code serait lisible par tout le monde, et recevrait vite du spam. Il est donc rangé dans `.env.local`, qui reste sur l'ordinateur et n'est jamais envoyé sur GitHub.

## Activer WhatsApp pour de vrai

On passe par l'**API officielle** de WhatsApp (WhatsApp Business Platform, « Cloud API » de Meta). Les applications non officielles qui pilotent un téléphone enfreignent les conditions de WhatsApp : le numéro peut être banni.

1. Créer un compte **Meta Business** (business.facebook.com) au nom de Mostyle.
2. Sur developers.facebook.com, créer une application de type « Business », et y ajouter le produit **WhatsApp**.
3. Ajouter le numéro **+237 6 20 25 57 71** et le vérifier par SMS ou par appel. Selon les cas, un numéro relié à la Cloud API ne peut plus être utilisé dans l'application WhatsApp classique. Meta propose une « coexistence » avec l'application WhatsApp Business dans certains pays : à vérifier au moment de l'inscription.
4. Créer un **jeton d'accès permanent** (utilisateur système), et relever l'**identifiant du numéro** (Phone number ID).
5. Faire approuver les **modèles de messages**, catégorie « Utilitaire », en français :
   - `nouvelle_demande` : « Bonjour {{1}}, vous avez reçu une nouvelle demande de rendez-vous sur Mostyle. Consultez votre messagerie : {{2}} »
   - `rdv_propose` : « Bonjour {{1}}, un rendez-vous vous est proposé sur Mostyle. Consultez votre messagerie pour le confirmer : {{2}} »
   - `rdv_confirme` : « Bonjour {{1}}, votre rendez-vous a été confirmé sur Mostyle. Détails dans votre messagerie : {{2}} »
   - `nouveau_message` : « Bonjour {{1}}, vous avez un nouveau message sur Mostyle. Consultez votre messagerie : {{2}} »
6. Écrire les clés dans `.env.local`, **jamais dans la conversation ni dans Git** :
   ```
   WHATSAPP_JETON=…
   WHATSAPP_ID_NUMERO=…
   ```
   Si un modèle a un autre nom chez Meta : `WHATSAPP_MODELE_NOUVELLE_DEMANDE=nom_chez_meta`.
7. Relancer `npm run dev`. Les notifications passent alors à l'état « Envoyée ».

**Coût** : Meta facture chaque message de modèle, selon le pays du destinataire et la catégorie (utilitaire, authentification). C'est à vérifier sur la grille tarifaire de Meta avant l'ouverture.

**Accord des personnes** : WhatsApp exige que chaque personne accepte de recevoir ces messages. Avant l'ouverture, ajouter à l'inscription une case « J'accepte d'être prévenu par WhatsApp », et un moyen de l'arrêter.

## Activer l'e-mail

N'importe quel service SMTP convient : Brevo (gratuit jusqu'à 300 e-mails par jour), Resend, ou une adresse Gmail avec un mot de passe d'application. Dans `.env.local` :

```
SMTP_HOTE=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_UTILISATEUR=…
SMTP_MOT_DE_PASSE=…
SMTP_EXPEDITEUR=Mostyle <notifications@votre-domaine>
```

## Plus tard : codes de vérification par WhatsApp

Le même numéro servira à envoyer des **codes de vérification**, à la connexion ou pour retrouver un mot de passe. Meta prévoit une catégorie de modèles **« Authentification »**, avec un bouton « Copier le code ». Ces codes s'ajouteront à Better Auth (connexion par code à usage unique) une fois WhatsApp activé. Voir le backlog (P1-08.2).

Quand le nom de domaine existera, remplacer `MOSTYLE_URL_PUBLIQUE` par l'adresse du site. Les liens des messages suivront.
