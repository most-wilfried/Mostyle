# Notifications

Décidé le 8 décembre 2026, revu le **23 décembre 2026** avec le porteur du projet.

## La règle : tout se passe dans Mostyle

- **Personne ne reçoit le numéro d'une autre personne sans son accord.** Les échanges passent par la messagerie interne de Mostyle.
- **Dans la messagerie**, tant qu'aucun rendez-vous n'est confirmé entre deux personnes, un numéro de téléphone tapé dans un message, une légende de photo ou le message d'une demande est remplacé par `[•••]`. C'est aussi le cas des liens qui ouvrent une autre messagerie (wa.me, t.me, m.me). Un message explique pourquoi. Une fois le rendez-vous confirmé, les deux personnes peuvent s'échanger leurs numéros si elles le veulent. Code : `src/lib/numeros.ts`.
  - Règle de détection : au moins 8 chiffres d'affilée, séparés au plus par un espace, un point, un tiret ou des parenthèses. Les prix (« 10 000 », « 1 500 000 »), les dates et les heures ne sont pas touchés.
- **Le numéro de téléphone du compte** n'est montré qu'à son propriétaire (et à l'équipe, dans l'administration).

## Quand une notification part

| Événement | Qui est prévenu | Modèle |
| --- | --- | --- |
| Un client envoie une demande ou propose un rendez-vous | Le professionnel | `nouvelle_demande` |
| Un professionnel propose un rendez-vous | Le client | `rdv_propose` |
| Un rendez-vous est confirmé | Celui qui l'avait proposé | `rdv_confirme` |
| Un nouveau message arrive | L'autre personne, **au plus une fois par demi-heure** | `nouveau_message` |
| Dossier de vérification envoyé, message, décision | Le pro ou l'équipe | `dossier_*` |

## Les canaux

| Canal | Coût | État |
| --- | --- | --- |
| Messagerie interne et cloche dans l'en-tête | Gratuit | **Actif** |
| Notifications du navigateur (Web Push) | Gratuit | **Actif** (clés générées par `npm run db:preparer`) |
| E-mail (Brevo, 300 par jour) | Gratuit | **Actif**, canal principal hors du site |
| SMS par téléphone passerelle | Prix du forfait SMS | **Prêt, éteint** |
| WhatsApp (API officielle de Meta) | Environ 2 à 3 FCFA par message | **Prêt, éteint** |

Le message est toujours générique. Il ne contient ni le numéro ni les coordonnées de l'autre personne, seulement un lien vers Mostyle. L'envoi se fait après la réponse (`after()` de Next.js) : une panne d'un canal ne bloque jamais la messagerie. Chaque envoi est tracé dans la table `notification` (destination masquée), visible dans `/admin/notifications`.

Les notifications du navigateur demandent une connexion **https** : elles marchent sur `http://localhost:3000` et sur le site en ligne, mais pas depuis un téléphone via `http://192.168…`. Sur iPhone, il faut d'abord ajouter Mostyle à l'écran d'accueil (iOS 16.4 ou plus récent).

Code : `src/lib/notifications.ts` (point d'entrée `notifier()`), `src/lib/telephone.ts` (SMS et WhatsApp).

## Le canal téléphone (SMS ou WhatsApp) : prêt, à brancher plus tard

Un seul réglage dans `.env.local` choisit le canal :

```
MOSTYLE_CANAL_TELEPHONE=aucun     (défaut : rien ne part par téléphone)
MOSTYLE_CANAL_TELEPHONE=sms       (téléphone passerelle)
MOSTYLE_CANAL_TELEPHONE=whatsapp  (API de Meta)
MOSTYLE_NUMERO_ENVOI=+237…        (affiché dans l'administration seulement)
```

Dans tous les cas :

- **Accord obligatoire** : la case « Recevoir aussi les alertes par SMS / WhatsApp » apparaît dans **Mon compte → E-mails** dès que le canal est allumé. Elle est **décochée par défaut** (colonne `alertesTelephone`). Sans accord, rien ne part par téléphone.
- Le numéro utilisé est celui du compte, saisi par la personne elle-même.
- L'e-mail reste envoyé en secours.

### Option 1 : SMS par un téléphone de Mostyle (forfaits Orange et MTN)

Idée du porteur du projet : profiter des forfaits SMS peu chers (environ 500 FCFA par mois chez Orange et MTN).

1. Un téléphone Android à deux SIM : une **Orange**, une **MTN**, chacune avec un forfait SMS. Il reste allumé, branché sur le secteur et connecté à Internet.
2. Installer l'application **SMS Gateway for Android** (open source, licence Apache-2.0, sms-gate.app). Elle affiche une adresse, un identifiant et un mot de passe.
3. Dans `.env.local` :
   ```
   MOSTYLE_CANAL_TELEPHONE=sms
   SMS_PASSERELLE_URL=http://<adresse du téléphone>:8080/message           (mode local)
   #  ou https://api.sms-gate.app/3rdparty/v1/messages                     (mode cloud, à vérifier dans la doc de l'application)
   SMS_PASSERELLE_UTILISATEUR=…
   SMS_PASSERELLE_MOT_DE_PASSE=…
   SMS_SIM_ORANGE=1
   SMS_SIM_MTN=2
   ```
4. Faire **un seul SMS de test** vers le numéro du porteur du projet.

**Choix de la SIM** : d'après le début du numéro (`operateurCameroun()`), car les forfaits couvrent souvent seulement le même réseau.

| Opérateur | Débuts de numéro reconnus |
| --- | --- |
| MTN | 650 à 654, 67X, 680 à 684 |
| Orange | 655 à 659, 69X, 640 |
| Nexttel | 66X |
| Camtel | 62X, fixes en 2 |

Un opérateur sans SIM dans le téléphone (Nexttel, Camtel), ou un numéro étranger : pas de SMS, l'e-mail suffit. **Revérifier ces préfixes** avant l'activation, car un opérateur peut en recevoir de nouveaux.

**Texte du SMS** (dictionnaire `emails.sms`) : « Mostyle : {sujet}. Voir : {lien} (ne répondez pas à ce numéro) ».

**Limites à connaître** :

- Les forfaits grand public sont prévus pour un usage personnel : un grand volume de SMS automatiques peut faire bloquer la SIM. À réserver au démarrage (quelques dizaines de SMS par jour), puis passer par un fournisseur agréé si le volume grandit.
- Lire le plafond exact de chaque forfait (nombre de SMS, durée, réseau couvert).
- Android demande une confirmation au-delà d'environ 30 SMS en 30 minutes : à régler sur le téléphone.
- Téléphone éteint, sans crédit ou sans Internet : pas de SMS (l'e-mail part quand même).
- L'expéditeur s'affiche comme un numéro ordinaire, pas « Mostyle ».

### Option 2 : WhatsApp depuis le numéro de Mostyle

On passe par l'**API officielle** de WhatsApp (WhatsApp Business Platform, « Cloud API » de Meta). Les applications non officielles qui pilotent un téléphone enfreignent les conditions de WhatsApp : le numéro peut être banni.

**Prix relevés le 23 décembre 2026** (à revérifier sur la grille de Meta, mise à jour chaque trimestre) :

- Message « Utilitaire » (nouvelle demande, rendez-vous) : environ **0,004 dollar, soit 2 à 3 FCFA**, pour le groupe « Reste de l'Afrique », où le Cameroun est probablement classé. Le Cameroun n'est pas nommé dans les sources consultées : à confirmer chez Meta.
- Exemple : environ 5 FCFA par demande (un message au pro, un au client), soit **environ 5 000 FCFA pour 1 000 demandes**.
- Pas d'abonnement en passant directement par Meta. Les intermédiaires (Wati, Twilio…) ajoutent leur commission.
- Depuis le 1er octobre 2026, les messages de modèle envoyés dans la fenêtre de 24 heures sont aussi facturés.

**Activation** :

1. Créer un compte **Meta Business** au nom de Mostyle, avec une carte bancaire pour payer.
2. Sur developers.facebook.com, créer une application « Business » et y ajouter le produit **WhatsApp**.
3. Ajouter le **numéro de Mostyle**. Il ne doit pas déjà servir dans l'application WhatsApp classique.
4. Créer un **jeton d'accès permanent** (utilisateur système), et relever l'**identifiant du numéro** (Phone number ID).
5. Faire approuver les **modèles de messages**, catégorie « Utilitaire », en français :
   - `nouvelle_demande` : « Bonjour {{1}}, vous avez reçu une nouvelle demande sur Mostyle. Consultez-la ici : {{2}} »
   - `rdv_propose` : « Bonjour {{1}}, un rendez-vous vous est proposé sur Mostyle. Consultez votre messagerie pour le confirmer : {{2}} »
   - `rdv_confirme` : « Bonjour {{1}}, votre rendez-vous a été confirmé sur Mostyle. Détails dans votre messagerie : {{2}} »
   - `nouveau_message` : « Bonjour {{1}}, vous avez un nouveau message sur Mostyle. Consultez votre messagerie : {{2}} »
6. Dans `.env.local`, **jamais dans la conversation ni dans Git** :
   ```
   MOSTYLE_CANAL_TELEPHONE=whatsapp
   WHATSAPP_JETON=…
   WHATSAPP_ID_NUMERO=…
   ```
   Si un modèle a un autre nom chez Meta : `WHATSAPP_MODELE_NOUVELLE_DEMANDE=nom_chez_meta`.
7. Tant que l'entreprise n'est pas vérifiée chez Meta, le nombre de messages par jour est plafonné.

## Pourquoi aucun numéro n'est dans le code

Le dépôt GitHub est **public**. Un numéro ou une clé écrits dans le code seraient lisibles par tout le monde. Tout est rangé dans `.env.local`, qui reste sur l'ordinateur ou le serveur et n'est jamais envoyé sur GitHub.

## Activer l'e-mail

N'importe quel service SMTP convient : Brevo (gratuit jusqu'à 300 e-mails par jour), Resend, ou une adresse Gmail avec un mot de passe d'application. Dans `.env.local` :

```
SMTP_HOTE=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_UTILISATEUR=…@smtp-brevo.com   (l'identifiant de l'onglet SMTP de Brevo)
SMTP_MOT_DE_PASSE=xsmtpsib-…        (la clé SMTP, pas la clé API ni le mot de passe du compte)
SMTP_EXPEDITEUR=Mostyle <adresse confirmée dans Brevo>
EMAILS_TEST_AUTORISES=votre@adresse   (seules ces adresses reçoivent un vrai e-mail en local)
MOSTYLE_EMAILS_REELS=                (1 sur le serveur public : envoi à tout le monde)
```

Sans `MOSTYLE_EMAILS_REELS=1`, chaque e-mail est enregistré en aperçu dans `stockage/apercu-emails/` (fichier HTML à ouvrir dans le navigateur). Les comptes de démonstration ont des adresses qui peuvent appartenir à de vraies personnes : ils ne reçoivent jamais de vrai e-mail.

Code : `src/lib/emails.ts` (mise en page, envoi, aperçu), textes dans `emails` des dictionnaires (`fr.ts`, `en.ts`).

### Quels e-mails partent

- **Codes de compte** (toujours) : confirmation de l'adresse à l'inscription, mot de passe oublié, changement d'adresse. Code à 6 chiffres, valable 10 minutes, 5 essais. Géré par le module `emailOTP` de Better Auth (`src/lib/auth.ts`), qui garde seulement une empreinte du code.
- **Notifications importantes** : nouvelle demande, rendez-vous proposé ou confirmé, dossier envoyé, décision sur le dossier.
- **Messages** : un e-mail seulement si aucune notification n'a pu s'afficher sur un appareil, et pas plus d'un toutes les 30 minutes.
- Chaque personne peut refuser les e-mails de notification dans Mon compte → E-mails. Les codes partent quand même.

Les messages sont des modèles écrits à l'avance. Seuls changent le prénom de la personne, le nom de qui écrit (le nom du salon pour un(e) pro), la prestation, la date et le prix.

## Plus tard : vérifier le numéro à l'inscription

Le téléphone passerelle (ou WhatsApp, catégorie « Authentification ») pourra envoyer un **code à 6 chiffres** pour vérifier le numéro à l'inscription, comme l'e-mail aujourd'hui. Voir le backlog (P1-08.2).

Quand le nom de domaine existera, remplacer `MOSTYLE_URL_PUBLIQUE` par l'adresse du site. Les liens des messages suivront.
