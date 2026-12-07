# Fiche de cadrage : application web de coiffure avec essai par IA

> Source : https://claude.ai/artifact/TYxtqT854kApgonEUMgWya — export du 2026-12-07

2026-12-07 · Guy Wilfried TCHOUTA

## L'essentiel

**Le projet est réalisable en application web installable, pour un lancement au Cameroun.** L'application permet d'essayer une coiffure sur son propre visage, puis de réserver un professionnel de la beauté, en salon ou à domicile.

Trois points décident de la réussite :

- **La qualité de l'essai** sur les cheveux crépus, les tresses et les dégradés. C'est le premier test à faire.
- **Le coût de l'IA.** Cinq modèles sur le visage coûtent environ 0,20 $ par demande. Il faut donc un quota gratuit, puis des essais payants.
- **La sécurité à domicile.** Elle demande une vérification d'identité des deux côtés et une personne joignable, pas seulement du code.

La première version couvre l'essai de coiffure, la vitrine des professionnels, le chat et le rendez-vous en salon. Le domicile ouvre juste après, quand la sécurité est prête. Le dressing virtuel vient ensuite.

## Le projet

L'application aide une personne à choisir une coiffure en la voyant sur elle, puis à trouver qui peut la réaliser. Elle s'adresse aux hommes comme aux femmes, d'abord au Cameroun.

**Les utilisateurs**

- **Client ou cliente** : essaie des coiffures, consulte les professionnels, réserve.
- **Professionnel** : coiffeur, coiffeuse, barbier, manucure ou esthéticienne. Il montre ses travaux et ses tarifs, et reçoit des demandes.
- **Équipe de l'application** : vérifie les comptes, traite les signalements et les alertes, gère le catalogue.

### 1. Chercher une coiffure et l'essayer

1. La personne tape le nom d'une coiffure.
2. L'application affiche les photos correspondantes ou proches.
3. Elle en choisit une et l'essaie sur sa photo.

### 2. Laisser l'IA proposer

1. Si elle ne trouve pas, la personne filme ou photographie son visage.
2. L'application tient compte de la forme du visage, de la longueur des cheveux et de la ligne d'implantation, en avant ou en arrière.
3. Elle propose cinq modèles directement sur son visage : coupe courte, dégradé, tresses ou autre.
4. Un bouton « Voir d'autres modèles » lance une nouvelle série.

### 3. Parcourir la vitrine des professionnels

Chaque professionnel a une page avec ses réalisations, ses spécialités, ses tarifs, sa zone et les avis de ses clients. La vitrine couvre la coiffure, la manucure et l'esthétique.

**Le prix de la main-d'œuvre.** Pour chaque coiffure qu'il propose, le professionnel indique le montant de sa main-d'œuvre. Il précise si ce prix est **fixe** ou **discutable selon certains critères**, qu'il choisit lui-même.

Exemple de fiche, avec des montants fictifs :

| Élément | Ce que voit le client |
|---|---|
| Coiffure | Box braids, taille moyenne |
| Main-d'œuvre | 10 000 FCFA |
| Prix | Discutable selon la longueur et la taille des tresses |
| Mèches | Non comprises, à apporter ou à acheter sur place |
| Déplacement | 2 000 FCFA, si la prestation est à domicile |
| Durée | Environ 5 heures |

Le professionnel coche ses critères dans une liste, ou en écrit un :

- longueur ou épaisseur des cheveux ;
- taille des tresses ou complexité du modèle ;
- mèches fournies par le client ou non ;
- distance, jour et heure ;
- plusieurs personnes à coiffer, ou client fidèle.

**La négociation dans le chat.** Si le prix est discutable, le client touche « Proposer un prix ». Le professionnel accepte, refuse ou fait une contre-proposition. Le montant accepté par les deux est enregistré avec le détail, puis sert de base à l'acompte. Il ne change ensuite qu'avec l'accord des deux.

### 4. Demander une prestation

Un formulaire demande la prestation, la date, le lieu et le budget. La personne choisit entre **aller chez le professionnel** et **le faire venir à domicile**. La discussion se fait dans le chat de l'application.

### 5. Essayer des vêtements, plus tard

La personne choisit une chemise, un t-shirt ou une tenue dans un dressing. Elle cadre son corps entier avec le téléphone, et l'IA lui montre le vêtement porté avant un achat éventuel.

## Ce qui existe déjà

L'essai et la réservation existent surtout séparément. L'application la plus proche repérée est [Koiffure](https://apps.apple.com/us/app/koiffure/id6496357822) : réservation en salon ou à domicile, vente de produits et une page d'essai de coiffure, sans précision sur l'usage de l'IA. Elle compte [170 téléchargements sur Android](https://www.appbrain.com/app/koiffure/com.beprosoft.koiffure) et sa dernière mise à jour date de décembre 2024. Cette liste n'est pas une étude exhaustive du marché.

| Solution | Ce qu'elle fait | Essai par IA | Réservation |
|---|---|---|---|
| [YouCam Makeup](https://www.unite.ai/fr/best-ai-hairstyle-apps/) | Reprend une coiffure depuis une photo de référence, avec maquillage et couleur | Oui | Non |
| [HairTry](https://www.unite.ai/fr/best-ai-hairstyle-apps/) | Essai en temps réel, analyse du visage, import de photos, surtout sur iPhone | Oui | Non |
| [FaceApp](https://www.unite.ai/fr/best-ai-hairstyle-apps/) | Plus de 25 coiffures et 35 couleurs en un geste | Oui | Non |
| [Planity](https://www.frenchweb.fr/planity-treatwell-ou-fresha-quelle-plateforme-choisir-pour-son-salon-de-coiffure-ou-de-soins-esthetiques/463489) | Réservation en France, abonnement payé par le salon | Non mentionné | Oui |
| [Treatwell](https://www.frenchweb.fr/planity-treatwell-ou-fresha-quelle-plateforme-choisir-pour-son-salon-de-coiffure-ou-de-soins-esthetiques/463489) | Réservation, 25 % de commission sur le premier rendez-vous d'un nouveau client | Non mentionné | Oui |
| [Plait](https://apps.apple.com/us/app/id6751553470) | Mise en relation avec des spécialistes des tresses, vanilles et locks | Non mentionné | Oui |

**Au Cameroun, la place n'est pas vide, mais elle reste ouverte**

- [Dolphpretty](https://maligah.com/entreprises/details/Dolphpretty?id=35401), à Yaoundé, met en relation des femmes avec des coiffeuses et esthéticiennes, en salon ou à domicile. Sa fiche ne mentionne pas d'essai par IA.
- [Fresha](https://www.fresha.com/lp/en/bt/hair-salons/in/cameroon) affiche 6 salons de coiffure et 11 professionnels dans le pays, avec une seule offre à domicile repérée.

**Ce qui peut nous différencier**

- Un parcours continu, de l'essai au professionnel qui a déjà réalisé cette coiffure.
- Un catalogue pensé pour les cheveux crépus, frisés et bouclés, là où les outils d'IA restent moins fiables.
- Une venue à domicile encadrée, avec des identités vérifiées des deux côtés.
- Le paiement par MTN MoMo et Orange Money.

## Faisabilité, fonction par fonction

| Fonction | Verdict | Comment, et avec quelle limite |
|---|---|---|
| Rechercher une coiffure par son nom | Réalisable | Catalogue avec mots-clés et noms locaux. Le vrai travail est de réunir des photos dont on a les droits. |
| Essayer une coiffure sur sa photo | Réalisable | Service d'IA externe. Celui de [Perfect Corp](https://docs.perfectcorp.com/reference/ai_hairstyle) accepte une photo de référence. Il faut un visage seul, de face, cheveux visibles. |
| Proposer cinq modèles sur le visage | Réalisable | L'IA choisit cinq coiffures du catalogue, puis génère cinq images. Le coût est multiplié par cinq. |
| Filmer le visage | Réalisable, simplifié | La caméra guide la personne et garde les meilleures images. L'essai se fait ensuite sur photo. |
| Tenir compte des cheveux | En partie | L'IA voit la longueur et l'implantation, mais pas la densité ni l'état réel. Quelques questions complètent. |
| Donner un avis sur la coiffure | Réalisable | Une IA qui lit les images rédige l'avis. Elle ne doit ni flatter ni juger le physique. |
| Vitrine de coiffeurs, manucures et esthéticiennes | Réalisable | Profils, photos, filtres et carte. La difficulté est de convaincre les premiers professionnels. |
| Demande en salon ou à domicile | Réalisable | Un formulaire, puis une acceptation par le professionnel. |
| Chat intégré | Réalisable | Messages conservés et consultables en cas de litige. Les utilisateurs en sont informés avant d'écrire. |
| Comparer la pièce d'identité et le visage | Réalisable | [Didit](https://didit.me/solutions/countries/cameroon/) accepte la CNI, le passeport et le permis camerounais. Aucune base de l'État n'y est connectée : un doute se traite à la main. |
| Alerter si quelqu'un ne confirme pas son retour | Réalisable | Relances automatiques, puis intervention d'une personne de l'équipe. |
| Prévenir automatiquement la police | À éviter | Aucun service de ce type n'a été identifié, et un téléphone déchargé créerait de fausses alertes. Une personne doit vérifier puis appeler. |
| Essayer des vêtements | Réalisable plus tard | De [0,04 $ à 0,10 $ par image](https://fal.ai/learn/tools/best-virtual-try-on-apis-2026) selon le service. L'image montre le style, pas la taille exacte. |
| Essai réaliste en vidéo, en direct | Difficile | Trop coûteux et trop instable pour une première version. |
| Garantir le résultat réel | Non réalisable | L'image est une simulation, et l'application doit l'écrire à côté de chaque résultat. |

**Le point à tester en premier : les cheveux texturés.** Selon [un éditeur d'outil d'essai](https://therighthairstyles.com/ai-braids-dreads-twists-afro-hairstyles-try-on/), les dégradés et les tresses moyennes ou larges sortent bien. Les micro-tresses, les motifs de nattes complexes et les cheveux crépus très serrés sont moins fidèles.

## Prestations à domicile et sécurité

Aucune visite à domicile n'est possible sans identité vérifiée **des deux côtés**. Le professionnel prend un risque en se déplaçant, et le client en prend un en ouvrant sa porte.

> *Schéma : Déroulé d'une prestation à domicile (visible dans la fiche en ligne)*

**Les règles proposées**

- **Vérification** : pièce d'identité, puis selfie en direct comparé à la photo de la pièce. Elle est exigée à la première demande à domicile, pas à l'inscription.
- **Adresse protégée** : seul le quartier est visible avant l'accord. L'adresse exacte apparaît après l'acompte.
- **Contact de confiance** : le professionnel indique un proche, qui peut suivre l'heure de début et de fin.
- **Confirmation de fin** : chacun confirme de son côté, avec un bouton « Tout va bien ». Les relances partent après la durée prévue, plus une marge de 30 minutes.
- **Majeurs uniquement** pour demander ou réaliser une prestation à domicile.

**Le chat.** Un message s'affiche avant la première discussion : « Les messages sont conservés et peuvent être consultés par notre équipe en cas de signalement, de litige ou d'alerte de sécurité. » L'équipe ne lit pas les conversations sans motif, et chaque consultation est enregistrée.

**Les autorités.** Une absence de confirmation n'est pas une preuve de délit. L'équipe vérifie d'abord, puis contacte les forces de l'ordre si l'inquiétude est réelle. Les pièces d'identité leur sont remises selon une procédure validée par un avocat camerounais.

**La limite à assumer.** Quelqu'un doit être joignable pendant toutes les heures où le domicile est ouvert. Au début, il vaut mieux limiter ces prestations à la journée et à quelques quartiers.

## Une application web installable

L'application sera une **PWA** (Progressive Web App) : un site que l'on ouvre dans le navigateur et que l'on peut ajouter à l'écran d'accueil. Elle a ensuite son icône et s'ouvre en plein écran, sans passer par l'App Store ni Google Play.

| Point | Android (Chrome) | iPhone |
|---|---|---|
| Installation | Bouton « Installer » possible dans l'application | À la main : Partager, puis « Sur l'écran d'accueil » |
| Appareil photo | Oui | Oui |
| Notifications | Oui, même sans installation | Oui, seulement après installation (iOS 16.4 ou plus) |

Source : [PWA sur iPhone, MobiLoud](https://www.mobiloud.com/blog/progressive-web-apps-ios). Sur iPhone, il faut donc prévoir un petit écran qui montre comment installer l'application. L'import d'une photo depuis la galerie sert de secours si la caméra pose problème.

> *Schéma : Architecture proposée · 7 composants (visible dans la fiche en ligne)*

Les clés des services d'IA restent sur le serveur, jamais dans le navigateur. Cela permet aussi de limiter le nombre d'essais et de changer de fournisseur sans toucher à l'application.

### Technologies retenues

[21st.dev](https://help.21st.dev/community) propose des composants en **React et Tailwind CSS**. Le plus simple est donc d'utiliser **TypeScript**, la version typée de JavaScript, du navigateur jusqu'au serveur.

| Partie | Choix | Pourquoi |
|---|---|---|
| Interface | Next.js, React, Tailwind CSS, composants 21st.dev | Les composants s'installent directement dans le projet |
| Serveur | Next.js avec Node.js, en TypeScript | Un seul langage et un seul projet à déployer |
| Tâches longues | Un petit programme séparé, en TypeScript | Génère les images et envoie les relances sans bloquer le site |
| Chat | Socket.IO | Messages en direct |
| Base de données | PostgreSQL, avec PostGIS | Gratuit, solide pour les réservations, et sait chercher « près de moi » |
| Carte | Leaflet et OpenStreetMap | Pas de licence à payer |
| Paiement | Un agrégateur comme Notch Pay ou MeSomb | Une seule intégration pour MTN MoMo et Orange Money |
| Identité | Didit ou Smile ID | Couvrent les pièces camerounaises |

La plupart des composants 21st.dev sont sous licence MIT, mais chaque page indique la sienne. Il faut les choisir avec mesure : trop d'animations ralentit un téléphone d'entrée de gamme et consomme des données mobiles.

### Hébergement à petit prix

On peut commencer à 0 €, puis passer à environ 5 € par mois dès les premiers vrais clients.

| Offre | Prix | Machine | À savoir |
|---|---|---|---|
| Oracle Cloud Always Free | 0 $ | 2 cœurs ARM, 12 Go de RAM, jusqu'à 200 Go de disque | Une machine peu utilisée peut être reprise. Bien pour tester. |
| OVHcloud VPS-1 | 4,54 $ par mois sur 12 mois, 5,35 $ sans engagement | 2 cœurs, 4 Go, 40 Go | Bon choix pour le lancement |
| Hetzner CX23 | 5,99 € par mois hors taxes, avec IPv4 | 2 cœurs, 4 Go, 40 Go | En rupture de stock le 25 novembre 2026 |

Prix relevés dans [ce comparatif de VPS](https://jesusiniesta.es/blog/best-vps-hosting-2026), vérifié le 25 novembre 2026.

**Le choix proposé** : OVHcloud pour le site officiel, dès la première ouverture au public. Oracle sert seulement de machine de test privée. Tout tourne avec Docker sur la même machine : site, tâches longues et base de données.

- Il faut ajouter un nom de domaine, payé à l'année.
- Une sauvegarde chiffrée de la base part chaque nuit vers un autre fournisseur.
- Les IA d'image restent chez des services externes, car ces petites machines n'ont pas de carte graphique.

### Un lancement professionnel dès le début

Un vrai nom de domaine et un serveur payant coûtent environ 62 € hors taxes la première année, sans compter l'IA. Le côté professionnel vient surtout du soin apporté au site, pas d'une grosse machine.

| Élément | Coût | Choix proposé |
|---|---|---|
| Nom de domaine en .com | [7,99 € HT la première année, puis 13,49 €](https://www.ovhcloud.com/fr/domains/tld/com/) | À prendre en premier |
| Nom de domaine en .cm | [69,99 € HT chez OVHcloud](https://www.ovhcloud.com/fr/domains/tld/comcm/) pour un .com.cm, [à partir de 8 500 FCFA chez Camtel](https://hosting.camtel.cm/?h=473593614) pour un .cm | À ajouter pour le Cameroun, en comparant les vendeurs locaux |
| Serveur OVHcloud VPS-1 | 5,35 $ par mois sans engagement, soit environ 54 € par an | Site officiel |
| Adresse e-mail au nom du site | Une boîte Starter est incluse avec le domaine OVHcloud | contact@ et support@ |
| Certificat HTTPS | Gratuit avec Let's Encrypt | Renouvelé automatiquement |

**À avoir avant d'annoncer le site**

- Nom vérifié : domaine, réseaux sociaux et marques à l'OAPI, l'office qui couvre le Cameroun
- Logo, couleurs et icône d'installation
- Conditions d'utilisation, confidentialité et page de contact
- Version de test séparée du site officiel
- Sauvegarde chaque nuit, avec une restauration déjà essayée
- Alerte automatique si le site tombe
- Une vingtaine de vrais profils, pour ne pas ouvrir une vitrine vide

**Pistes de nom**

- **Most Beauty** : le nom provisoire du projet. Il est clair, mais « beauty » évoque davantage un public féminin.
- **Mostyle** : contraction de « most » et « style ». Plus court et plus mixte, il convient aussi aux vêtements. C'est la piste conseillée.
- **Miroya** : inspiré de « miroir ».
- **Tressia** : inspiré de « tresse », mais limité à la coiffure.

Une recherche rapide n'a pas montré d'application de beauté portant ces noms. La disponibilité des domaines et des marques n'est pas encore vérifiée. Mieux vaut éviter un nom proche de « Koiffure », déjà utilisé.

### IA distante ou IA sur notre propre machine

Pour les tests et le pilote, l'IA distante payée à l'image coûte le moins cher. Une machine avec carte graphique se paie même quand personne ne l'utilise.

| Solution | Prix | Quand la choisir |
|---|---|---|
| IA distante, à l'image | [0,04 $ par image](https://fal.ai/models/fal-ai/image-apps-v2/hair-change/playground) | Tests et pilote |
| Carte graphique louée à l'heure | [0,27 $ à 0,89 $ par heure](https://runpod.io/gpu-cloud) pour 24 Go chez Runpod | Essayer un modèle libre pendant quelques heures |
| Serveur dédié avec carte graphique | [214 € (249 $) par mois, plus 209 € d'installation](https://www.hetzner.com/pressroom/hetzner-expands-its-gpu-portfolio-with-the-gex45/) chez Hetzner | Au-delà d'environ 6 200 images par mois |

Le seuil de 6 200 images correspond à 249 $ divisés par 0,04 $, soit environ 1 245 séries de cinq modèles. Il ne compte ni l'installation ni le temps de maintenance.

Un modèle libre à tester est [FLUX.2 klein 4B](https://bfl.ai/models/flux-2-klein), utilisable commercialement. Sa qualité sur les tresses et les cheveux crépus reste à vérifier.

### Héberger les données au Cameroun

C'est possible : on loue un serveur virtuel dans le pays et on y installe PostgreSQL.

| Fournisseur | Ce qu'il propose | À vérifier |
|---|---|---|
| [Camtel](https://hosting.camtel.cm/index.php/home/vps) | VPS à 12 000 FCFA par mois (1 cœur, 2 Go de RAM, 100 Go) ou 14 500 FCFA (4 Go de RAM) | Le débit : 1 Mbit/s annoncé sur le premier prix, trop faible pour des photos |
| [ST Digital](https://www.digitalbusiness.africa/?p=65394) | Serveurs virtuels dans un centre de données à Douala, et une [offre de cartes graphiques annoncée en 2025](https://www.digitalbusiness.africa/?p=89590) | Prix et disponibilité, sur devis |
| [VSPTECH](https://vsptech.host/) | VPS payables par MTN MoMo et Orange Money | Ses VPS Linux sont annoncés en Europe, malgré une équipe au Cameroun |

Une base au Cameroun ne règle pas tout. Une photo envoyée à une IA étrangère sort quand même du pays. Pour la démonstration, on utilise des données fictives et des volontaires informés. Avant l'ouverture au public, on demande un devis à Camtel et à ST Digital, et on fait valider le montage par un avocat.

## Gagner de l'argent

L'application est une **place de marché**, avec une partie **SaaS** : un abonnement payé par les professionnels. Au lancement, la commission est la plus facile à accepter, car le professionnel ne paie que s'il gagne un client.

| Source de revenu | Qui paie | Quand l'activer | Proposition de départ |
|---|---|---|---|
| Commission sur les réservations | Le professionnel | Dès le pilote | 10 %, prélevés sur l'acompte |
| Essais d'IA supplémentaires | Le client | Dès le pilote | Une série de cinq modèles offerte, puis 500 FCFA les deux séries |
| Abonnement Pro | Le professionnel | Après les premiers clients réguliers | 3 000 à 5 000 FCFA par mois : agenda, statistiques, plus de photos |
| Mise en avant dans la vitrine | Le professionnel | Quand la vitrine est bien remplie | Toujours signalée comme sponsorisée |
| Partenariats avec des boutiques | La marque | Avec le dressing | Commission sur les ventes |

Ces tarifs sont des hypothèses à tester auprès de professionnels.

La commission porte sur la main-d'œuvre seulement. Les mèches et le déplacement sont des frais, et les taxer pousserait à conclure hors de l'application.

**Exemple pour une prestation de 10 000 FCFA** (avec 1 $ ≈ 560 FCFA)

| Poste | Montant (FCFA) |
|---|---|
| Commission de 10 % | + 1 000 |
| Frais de paiement mobile, environ 2 % du total | − 200 |
| Une série de cinq modèles, 0,20 $ | − 110 |
| Une vérification d'identité, 0,33 $, la première fois | − 185 |
| **Reste avant hébergement, salaires et taxes** | **≈ 505** |

**Le chiffre à surveiller** : hors vérification d'identité, la commission nette de 800 FCFA paie environ sept séries gratuites. Si moins d'une personne sur sept réserve après son essai, l'IA coûte plus qu'elle ne rapporte. D'où le quota.

**Réduire la facture d'IA**

- Générer d'abord deux modèles, puis les trois autres quand la personne fait défiler.
- Utiliser des images de taille moyenne et ne passer en haute qualité qu'au moment d'enregistrer.
- Garder les résultats pour ne jamais payer deux fois le même essai, si la personne l'accepte.
- Fixer un plafond de dépense par jour.

Sources : [frais de paiement mobile](https://kolonell.com/fr/blog/comparatif-agregateurs-paiement-cameroun-2026), [vérification d'identité](https://didit.me/solutions/countries/cameroon/), [essai de coiffure](https://fal.ai/models/fal-ai/image-apps-v2/hair-change/playground). Didit offre 10 $ de crédit par mois, soit une trentaine de vérifications.

## Périmètre

La première version doit prouver une chose : une personne essaie une coiffure, puis réserve un professionnel.

**Version 1 : essayer et réserver en salon**

- Catalogue d'une quarantaine de coiffures, hommes et femmes, avec recherche
- Essai sur photo et proposition de cinq modèles, avec quota
- Avis de l'IA sur la coiffure choisie
- Vitrine des professionnels : coiffure, manucure, esthétique
- Prix de la main-d'œuvre par coiffure, fixe ou discutable ; formulaire de demande et négociation dans le chat
- Acompte par paiement mobile, avis clients et signalement
- Installation sur le téléphone

**Version 2 : le domicile**

- Vérification d'identité des clients et des professionnels
- Suivi de mission, contact de confiance, bouton SOS et alertes
- Abonnement Pro et agenda en temps réel

**Version 3 : le dressing**

- Essai de vêtements sur une photo du corps entier
- Conseils de style et boutiques partenaires

**Ajouts proposés**

- Une fiche à montrer au coiffeur : image, longueur, mèches à prévoir, durée et budget
- Le partage du résultat sur WhatsApp, qui fait aussi connaître l'application
- Un mode économe en données, avec des images légères
- Une interface en français et en anglais, les deux langues officielles du Cameroun
- Un lien personnel vers la vitrine, que chaque professionnel partage à ses clients

## Risques et règles

| Risque | Ce que l'on fait |
|---|---|
| Rendu peu fidèle sur certains cheveux | Tester plusieurs services sur des visages et des cheveux variés avant de développer. Retirer du catalogue les coiffures mal rendues. |
| Facture d'IA qui grimpe | Quota d'essais gratuits par compte, plafond de dépense, résultats déjà générés conservés si la personne l'accepte. |
| Photos du catalogue sans droits | Images sous licence, photos fournies par les coiffeurs avec accord écrit des modèles, ou images générées. Pas de reprise sur Google, Instagram ou Pinterest. |
| Aucun coiffeur inscrit au lancement | Commencer dans une seule ville, Douala ou Yaoundé, avec une vingtaine de professionnels contactés directement. |

**La loi camerounaise.** La loi n° 2024/017 sur les données personnelles devait être respectée au plus tard le 23 juin 2026. Selon [cette analyse](https://cio-mag.com/?p=59861), elle soumet à autorisation préalable le traitement des données et leur transfert à l'étranger. Un serveur en France et des IA étrangères sont donc concernés.

**Le RGPD** peut aussi s'appliquer si l'application est exploitée depuis la France. Un avocat doit valider ces deux points avant l'ouverture au public.

**Deux usages du visage, à séparer strictement**

- **L'essai de coiffure** modifie une photo sans identifier la personne. La photo est supprimée rapidement, sauf si elle choisit de la garder.
- **La vérification d'identité** compare un selfie à une pièce. Ce sont alors des [données biométriques](https://www.donneespersonnelles.fr/donnees-biometriques-rgpd), avec un consentement séparé.

Le plus sûr est de laisser le prestataire traiter les pièces d'identité. L'application garde seulement le résultat, la date et une référence du dossier. Il faut fixer avec lui la durée de conservation utile en cas d'enquête.

**Les professionnels.** Les conditions d'exercice de la coiffure et de l'esthétique au Cameroun restent à vérifier. En attendant, le badge « identité vérifiée » ne doit pas laisser croire que la compétence est certifiée. Celle-ci se juge aux réalisations et aux avis.

## Style et ordre de réalisation

Le site doit être doux, clair et agréable, sans couleurs trop foncées ni criardes. La direction conseillée est **ciel, rose et pêche**. Trois palettes sont à comparer sur la [planche de propositions](https://claude.ai/artifact/ARSBSLEqRyovPBDSsoLrMM).

| Palette | Boutons | Bleu doux | Rose | Troisième couleur |
|---|---|---|---|---|
| 1. Ciel, rose et pêche | #4675AD | #DCEAF7 | #F6CFDA | Pêche #FCE6D4 |
| 2. Bleu pastel, rose et menthe | #B4D4EC | #E1F0F9 | #F7D3D9 | Menthe #D9EFE5 |
| 3. Bleu lavande, rose et vanille | #6570B2 | #E4E8F9 | #F5D2E1 | Vanille #FBF1D3 |

Le blanc et le bleu dominent, le rose et la troisième couleur restent des touches. Elles se mélangent sur toutes les pages, pour que chacun se sente concerné.

### Phase 1 : les interfaces, page par page

On construit d'abord toutes les pages avec des données d'exemple. Les boutons répondent, mais il n'y a encore ni base de données, ni IA, ni paiement.

| Étape | À construire | Terminé quand |
|---|---|---|
| 0. Préparation | Dépôt Git, projet Next.js, README | Le projet démarre et le premier push est fait |
| 1. Base visuelle | Couleurs, police, boutons, champs, cartes, en-tête, menu mobile, pied de page | Chaque élément est propre sur téléphone et ordinateur |
| 2. Page d'accueil | Titre, recherche, avant/après, coiffures populaires, trois étapes, aperçu des professionnels | Tous les liens mènent quelque part |
| 3. Catalogue | Grille, recherche, filtres, cas « aucun résultat » | La recherche fonctionne sur les données d'exemple |
| 4. Fiche coiffure | Photos, durée, entretien, prix, boutons d'action | On passe du catalogue à la fiche, puis à l'essai |
| 5. Essai simulé | Consentement, photo, attente, avant/après, cinq suggestions | Le parcours complet se fait sans IA réelle |
| 6. Professionnels | Liste, filtres, profil, travaux, main-d'œuvre fixe ou discutable, avis | On trouve un professionnel et on lit ses prix |
| 7. Demande | Prestation, date, budget, salon ou domicile, récapitulatif | Le formulaire vérifie les champs et confirme l'envoi simulé |
| 8. Inscription et connexion | Choix client ou professionnel, connexion, mot de passe oublié | Les écrans et les messages d'erreur sont prêts |
| 9. Espace client | Essais enregistrés, favoris, demandes, profil | Toutes les rubriques sont accessibles |
| 10. Chat simulé | Discussions, proposition de prix, accord, refus, contre-proposition | Une négociation complète peut être jouée |
| 11. Espace professionnel | Demandes, travaux, tarifs, disponibilités | Le professionnel peut modifier ses données d'exemple |
| 12. Espace administrateur | Vérifications, signalements, catalogue | Chaque action donne un résultat visible |
| 13. Finitions | Pages légales, erreur 404, installation sur téléphone, contrôle qualité | Le site est vérifié de 360 à 1440 px |

La banque d'images se prépare en parallèle. Le test des IA commence dès que la page d'accueil est prête.

### Phases suivantes

- **Phase 2, faire fonctionner** : base de données, comptes, vrais profils, demandes, chat en direct, essai par IA, paiement mobile.
- **Phase 3, ouvrir au public** : site officiel, domaine, sauvegardes, validation juridique, pilote dans une ville.
- **Ensuite** : prestations à domicile sécurisées, puis dressing virtuel.

## Démarrer avec Claude Code

Claude Code fait les vérifications, crée le dépôt et publie tout le backlog sur GitHub. Les messages ci-dessous se copient un par un dans la conversation, dans l'ordre. On attend la fin de l'un avant d'envoyer le suivant.

### Avant le premier message

- Avoir un compte GitHub
- Installer VS Code et l'extension Claude Code, puis se connecter
- Créer un dossier vide nommé `most-beauty` et l'ouvrir dans VS Code
- Y placer `CLAUDE.md` et `ROADMAP.md`
- Exporter cette fiche en Markdown et la placer dans `docs/cadrage.md`
- Choisir l'une des trois palettes ; sans choix, on part sur ciel, rose et pêche

### Message 1 : vérifier l'ordinateur

```text
Lis CLAUDE.md, ROADMAP.md et docs/cadrage.md en entier.
Résume-moi le projet en dix lignes et signale toute contradiction entre ces fichiers.

Vérifie ensuite mon ordinateur, sans rien installer ni modifier :
- le système et le dossier ouvert ;
- Git, avec mon nom et mon adresse e-mail ;
- Node.js et npm, dans des versions compatibles avec la version stable actuelle de Next.js ;
- GitHub CLI (gh) et ma connexion à GitHub ;
- l'autorisation « project » de gh, nécessaire pour créer le tableau du backlog.

Présente le résultat dans un tableau : élément, état, action à faire.
S'il manque quelque chose, donne-moi les commandes exactes à taper, une par une, et explique chacune en une phrase.
Ne me demande jamais d'écrire un mot de passe ou un jeton dans cette conversation.
Arrête-toi ensuite et attends ma réponse.
```

### Message 2 : créer le dépôt Git

```text
Refais les vérifications. Si tout est prêt, prépare le dépôt Git :
- branche principale « main » ;
- dépôt GitHub privé nommé « most-beauty » ;
- .gitignore adapté à Next.js, qui exclut les fichiers .env ;
- README court en français ;
- CLAUDE.md, ROADMAP.md et docs/cadrage.md dans le dépôt.

Montre-moi d'abord la liste des fichiers et les commandes prévues.
Vérifie qu'aucun secret ni fichier personnel ne sera envoyé.
Attends mon accord, puis fais le premier commit, crée le dépôt et pousse « main ».
À la fin, donne-moi le lien du dépôt et vérifie que tout est bien en ligne.
N'installe pas encore Next.js.
```

### Message 3 : préparer le backlog complet

```text
Prépare le backlog complet du projet à partir de ROADMAP.md et docs/cadrage.md.
Écris-le d'abord dans docs/backlog.md, sans rien créer sur GitHub.

Organisation :
- un jalon par phase : Interfaces, Fonctionnement, Ouverture au public, Suite ;
- une issue principale par étape, puis une issue par élément réalisable séparément ;
- toutes les étapes de 0 à 13, les phases 2 et 3, le domicile et le dressing ;
- les travaux parallèles : banque d'images, test des IA, nom et domaine, questions juridiques.

Chaque issue contient :
- un titre court en français ;
- une user story : « En tant que…, je veux…, afin de… », sauf pour une tâche technique ;
- les tâches à cocher ;
- les critères d'acceptation, dont mobile, accessibilité et absence de bouton mort pour les pages ;
- les dépendances, la priorité (haute, moyenne, basse) et la taille (S, M, L) ;
- le jalon et les étiquettes.

Détaille finement la phase 1. Garde les phases suivantes plus générales, à affiner le moment venu.
N'invente pas de fonction absente des documents : propose-la à part.
Vérifie les doublons, les oublis et l'ordre des dépendances.
Montre-moi ensuite un résumé avec le nombre d'issues par étape, et attends ma validation.
```

### Message 4 : publier le backlog sur GitHub

```text
Le backlog est validé. Publie docs/backlog.md sur GitHub avec gh :
1. vérifie le dépôt, ma connexion et l'autorisation « project » ;
2. liste les étiquettes, jalons et issues déjà présents pour éviter les doublons ;
3. crée les étiquettes et les jalons ;
4. crée les issues dans l'ordre et relie les dépendances avec leurs vrais numéros ;
5. crée un GitHub Project privé « Most Beauty », relié au dépôt ;
6. prépare les colonnes À faire, En cours, À vérifier et Terminé ;
7. ajoute toutes les issues dans À faire.

Si une création échoue, arrête-toi, explique le problème et reprends sans créer de doublon.
Si un réglage est impossible avec gh, donne-moi les clics à faire sur GitHub.
À la fin, compare GitHub avec docs/backlog.md, donne-moi les nombres et les liens, puis committe et pousse docs/backlog.md.
```

### Message 5 : réaliser l'étape 0

```text
Commence l'étape 0 du ROADMAP. Son issue passe dans En cours.
Crée la branche feat/preparation.
Installe la version stable actuelle de Next.js avec TypeScript strict, App Router, Tailwind CSS et ESLint, sans écraser les fichiers existants.
Explique-moi la structure du projet en quelques lignes.
Vérifie le lint, les types, la compilation et le démarrage local.
Fais de petits commits, pousse la branche et ouvre une pull request reliée à l'issue.
Donne-moi la commande pour lancer le site et l'adresse à ouvrir.
Ne fusionne pas et ne commence pas l'étape 1 sans mon accord.
```

### Message à réutiliser pour chaque étape

Remplacer `X` par le numéro de l'étape, après avoir vérifié la précédente.

```text
L'étape précédente est validée. Fusionne sa pull request, ferme son issue et mets « main » à jour.
Passe à l'étape X du ROADMAP.

Annonce d'abord les éléments à construire et attends mon accord.
Travaille ensuite sur une nouvelle branche, élément par élément, avec un commit pour chacun.
Respecte CLAUDE.md, surtout le style, le mobile et l'absence de bouton mort.
Teste à 360, 390, 768, 1024 et 1440 px, puis vérifie le lint, les types et la compilation.
Pousse la branche, ouvre la pull request, mets le backlog et ROADMAP.md à jour.
Termine par un compte rendu court : ce qui est fait, ce que je dois vérifier, ce qui reste à décider.
Ne fusionne pas avant mon accord.
```

### Le rythme

On garde une seule étape en cours. Le suivi du travail se fait dans GitHub, et `ROADMAP.md` donne la vue d'ensemble. La fiche de cadrage ne change que si le projet lui-même change.

## Étapes et décisions

Ces étapes concernent le lancement et avancent en parallèle du développement des pages. On teste l'IA tôt, car tout le projet dépend de la qualité de l'essai.

1. **Tester l'essai** : 2 ou 3 services, 10 coiffures, 10 volontaires aux cheveux variés. On continue si au moins 7 résultats sur 10 sont jugés crédibles (seuil proposé).
2. **Interroger le terrain** : 10 professionnels et 10 clients à Douala ou Yaoundé, sur les prix, la commission et le domicile.
3. **Dessiner les écrans** et choisir quelques composants 21st.dev.
4. **Construire la version 1**, en commençant par l'essai, puis la vitrine, le chat et l'acompte.
5. **Déployer la démonstration** sur la machine gratuite et la tester sur des téléphones d'entrée de gamme.
6. **Lancer le pilote** dans une ville, puis mesurer combien d'essais mènent à une réservation.
7. **Ouvrir le domicile** quand la vérification, les alertes et la permanence humaine sont prêtes.

**Faire connaître l'application** : vidéos avant/après sur TikTok, Facebook et Instagram, avec l'accord des personnes filmées. Les professionnels du pilote partagent aussi leur vitrine sur WhatsApp.

**À décider avant de commencer**

- Douala ou Yaoundé pour le pilote ?
- Qui travaille sur le projet, et qui est présent au Cameroun ?
- Qui répond aux alertes quand le domicile ouvre, et à quelles heures ?
- Quel budget mensuel maximum pour l'IA ?
- Quelle structure juridique pour encaisser les paiements mobiles ?
- Quelle date pour la première démonstration ?
- Quel nom pour l'application ?
