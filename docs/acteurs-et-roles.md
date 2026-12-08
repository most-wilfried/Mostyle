# Acteurs et rôles de Mostyle

Décisions prises avec le porteur du projet le 8 décembre 2026. Ce document sert de base à la création des comptes (prompt 03) et aux étapes suivantes.

## Principes retenus

- **Un seul compte par personne, avec des rôles.** Tout le monde s'inscrit comme client. Une personne qui veut proposer ses services ajoute un **profil professionnel**, qui reste « À vérifier » jusqu'à sa validation.
- **Un compte par professionnel.** Les salons à plusieurs employés (un gérant qui ajoute son équipe) viendront plus tard.
- **Connexion par téléphone et par e-mail**, avec le téléphone mis en avant. Dans la première version, le numéro de téléphone est demandé dès l'inscription, mais la connexion se fait par e-mail et mot de passe. La connexion par code SMS arrivera avec un vrai service d'envoi de SMS.
- **Rôles de départ : client, professionnel, administrateur.** Le rôle administrateur ne peut jamais être choisi dans un formulaire ni envoyé par le navigateur. Le premier administrateur est créé par une commande sur le serveur.

## 1. Visiteur (sans compte)

- Parcourt le catalogue et cherche une coiffure.
- Consulte les profils des professionnels : travaux, tarifs, avis.
- Utilise la démonstration avec les portraits d'exemple.

## 2. Client

- Essaie une coiffure sur sa propre photo, avec un avant/après, et reçoit des suggestions. L'essai est payant (voir « Modèle économique »).
- Enregistre ses coiffures et ses professionnels préférés.
- Demande une prestation. Il choisit d'abord **comment être servi** :
  - **au salon, près de chez lui** : on prend sa position et on lui montre les salons reconnus par Mostyle autour de lui ;
  - **à domicile** : on prend aussi sa position et on lui montre les professionnels proches qui se déplacent.
  Puis il envoie sa demande au professionnel choisi.
- Discute avec le professionnel et négocie le prix quand il est « Discutable ».
- Laisse un avis après la prestation.
- Signale un problème. Pendant une prestation à domicile (version 2), il dispose d'un bouton SOS.
- Version 3 : essaie des vêtements dans le dressing.

## 3. Professionnel (prestataire)

Coiffeur, barbier, manucure, pédicure, prothésiste ongulaire (pose d'ongles, nail art), maquilleuse, spécialiste du microblading et des sourcils, des cils, esthéticienne (soins du visage, épilation), masseuse.

- À l'inscription, il **coche toutes les prestations** qu'il propose : une même personne peut faire la manucure, la pédicure et la coiffure.
- Il indique **s'il se déplace** : au salon seulement, à domicile seulement, ou les deux. Il donne sa ville (Douala, Yaoundé, ou une autre ville qu'il écrit) et son quartier. Plus tard, il placera l'adresse exacte de son salon, ou de son domicile s'il se déplace, sur une carte.

- Crée sa vitrine : présentation, quartier, horaires, photos de ses réalisations.
- Fixe ses tarifs par coiffure : main-d'œuvre, prix « Fixe » ou « Discutable », mèches et déplacement affichés à part.
- Accepte ou refuse les demandes, répond dans le chat et fait une proposition de prix.
- Confirme la fin d'une prestation et répond aux avis.
- Peut payer des essais par IA pour ses clientes (voir « Modèle économique »).
- Fait vérifier son identité. Il doit être vérifié pour être visible.

## 4. Équipe Mostyle (administration)

Elle commence avec un seul rôle, **administrateur**. Ce rôle sera ensuite partagé :

| Rôle | Ce qu'il fait |
| --- | --- |
| **Super-administrateur** | A tous les droits. Gère les réglages et nomme les autres membres de l'équipe. |
| **Vérificateur** | Traite les dossiers d'identité que la vérification automatique n'a pas pu trancher. |
| **Modérateur / support** | Traite les signalements, masque un avis ou une photo, suspend un compte, gère les litiges et les alertes SOS. |
| **Gestionnaire du catalogue** | Ajoute, modifie et retire les modèles officiels : coiffures, modèles d'ongles, maquillages, sourcils. Photos, catégories, types de cheveux. |
| **Gestionnaire du dressing** (version 3) | Ajoute les vêtements (chemises, robes…) : photos, tailles, couleurs, catégories. Contrôle la qualité des essais de vêtements par IA. |

Règles communes :

- Une conversation n'est lue qu'en cas de signalement, de litige ou d'alerte de sécurité. Les utilisateurs en sont informés.
- Chaque action de l'équipe (validation, suspension, lecture d'un dossier) est enregistrée dans un journal : qui, quoi, quand.
- Un membre de l'équipe ne peut pas valider son propre dossier.

## 5. Services extérieurs (plus tard)

- **Service d'IA** : pose la coiffure sur la photo ; puis les modèles d'ongles sur la photo des mains, le maquillage et le microblading sur le visage ; en version 3, les vêtements à partir de la silhouette. À choisir : de bonne qualité, mais à un prix raisonnable.
- **WhatsApp Business** : messages de notification envoyés depuis le numéro de Mostyle.
- **Vérification d'identité** : lecture de la pièce, comparaison du visage, détection d'un vrai visage en direct.
- **Paiement mobile** : MTN Mobile Money et Orange Money, probablement via un agrégateur camerounais.
- **E-mails, puis SMS** : notifications de secours et codes de connexion.

## Prestations

| Prestation | Essai par simulation |
| --- | --- |
| Coiffure, barbier | Démonstration aujourd'hui, essai réel en phase 2 |
| Manucure, pose d'ongles et nail art | À venir : photo des mains, modèles posés sur les ongles |
| Maquillage | À venir : maquillage appliqué sur la photo du visage |
| Microblading et sourcils | À venir : sourcils réalisés chez d'autres personnes, simulés sur le visage |
| Pédicure, cils, soins du visage, épilation, massage | Pas d'essai prévu |

La liste est dans `src/data/services.ts`. Chaque essai consomme des crédits (voir « Modèle économique »).

## Demande et notifications

1. Le client choisit la prestation, puis « au salon près de chez moi » ou « à domicile ».
2. Le site demande sa position. Elle sert à trier les professionnels du plus proche au plus loin. S'il refuse, il choisit sa ville.
3. Il envoie sa demande au professionnel choisi.
4. Le professionnel est prévenu :
   - **d'abord par WhatsApp**, très utilisé au Cameroun : un message générique envoyé depuis le numéro de Mostyle, par exemple « Une personne souhaite vos services. Connectez-vous à Mostyle pour voir sa demande : <lien> ». Le message ne contient pas le numéro du client ;
   - **par e-mail**, en solution de secours ;
   - par SMS, seulement si les deux autres ne sont pas possibles.
5. Le professionnel se connecte pour lire la demande et répondre dans le chat.

Aujourd'hui, la recherche par proximité utilise des profils d'exemple et la demande est simulée. En phase 2, la proximité sera calculée par la base (PostGIS), et les messages seront envoyés par l'API WhatsApp Business et un service d'e-mail.

## Vérification d'identité

### Qui doit être vérifié

| Acteur | Quand |
| --- | --- |
| Professionnel | **Obligatoire.** Il remplit d'abord ses informations de base, puis complète son compte (pièce d'identité, visage). Sans cela, son compte reste **inactif** et sa vitrine invisible. |
| Client | **Obligatoire** avant une prestation à domicile (version 2). Facultative sinon, pour obtenir un badge « Identité vérifiée ». |

À confirmer : faut-il exiger la vérification de **tous** les clients dès l'inscription ? C'est plus sûr, mais beaucoup de personnes abandonneraient avant d'avoir essayé le site.

### Parcours

1. **Formulaire** : nom et prénoms tels qu'ils figurent sur la pièce, date de naissance, numéro de téléphone, type de pièce (CNI, passeport, carte de séjour), numéro de la pièce, dates de délivrance et d'expiration.
2. **Scan de la pièce** : photo du recto et du verso, prise avec l'appareil photo du téléphone, guidée par un cadre. Une photo floue ou avec reflet est refusée tout de suite.
3. **Lecture automatique** : le service lit le nom, le numéro et les dates sur la pièce.
4. **Contrôles** :
   - la pièce n'est pas expirée ;
   - les informations lues correspondent à celles du formulaire ;
   - la personne a l'âge minimum.
5. **Selfie en direct** : la personne tourne la tête ou cligne des yeux. On vérifie ainsi qu'il s'agit d'un vrai visage, et non d'une photo de photo.
6. **Comparaison des visages** : le selfie est comparé à la photo de la pièce. Le service renvoie un score de ressemblance.
7. **Décision** :
   - tout concorde : dossier accepté ;
   - doute (score moyen, date illisible) : examen par un vérificateur ;
   - écart net : dossier refusé, avec le motif et la possibilité de recommencer.
8. **Suivi de l'expiration** : rappel 30 jours avant. Le jour de l'expiration, le badge disparaît et une nouvelle vérification est demandée.

### Règles de sécurité

- **On ne programme pas nous-mêmes la comparaison des visages** : on passe par un service spécialisé, qui couvre les pièces d'identité camerounaises. Smile ID en est un exemple, à comparer avec d'autres.
- Le visage et la pièce d'identité sont des données sensibles. Il faut :
  - un consentement clair, distinct de l'inscription ;
  - deux traitements séparés : le selfie de l'essai de coiffure n'est jamais réutilisé pour la vérification, et inversement ;
  - une conservation courte : les images sont supprimées une fois la décision prise. On garde seulement le résultat, la date d'expiration et les 4 derniers chiffres du numéro.
- Accès aux dossiers réservé aux vérificateurs, et chaque consultation est enregistrée dans le journal.
- Faire relire ce dispositif par un juriste avant l'ouverture, à cause de la loi camerounaise de 2024 sur la protection des données personnelles.

## Modèle économique

- **Les prestations ne passent pas par la plateforme.** Le client paie le professionnel directement, en espèces ou par Mobile Money. Mostyle ne prend pas de commission sur les prestations. Il n'y a donc ni argent à garder en attente ni remboursement à gérer.
- **Les essais de coiffure par IA sont payants**, sous forme de **crédits d'essai** :
  - **la cliente paie** ses essais depuis son compte ;
  - ou **le professionnel offre** l'essai : il achète des crédits et les met à disposition sur ses coiffures (« Essai offert par [salon] »). L'essai est alors à ses frais.
- Un essai consomme un crédit, une seule fois. En cas d'échec technique, le crédit est rendu automatiquement.
- Moyens de paiement : à choisir plus tard, avec MTN Mobile Money et Orange Money en priorité.
- **2 essais gratuits** à l'inscription, pour faire découvrir le service (décidé le 8 décembre 2026). Chaque essai consomme des appels à l'IA, donc ce nombre reste limité.
- **Comptes de test** : pendant les essais internes, un compte réservé à l'équipe aura des essais illimités. Ce droit ne peut être donné que par un super-administrateur, jamais depuis un formulaire, et il est retiré avant l'ouverture au public.

## Dressing (version 3, en attente)

Cette partie est mise en attente : le site l'affiche comme « bientôt disponible ».


- **Scan de la personne** : quelques photos guidées (de face, de profil) pour estimer sa silhouette et ses mesures.
- **Suggestions** : l'IA propose les vêtements qui lui vont le mieux parmi ceux du catalogue, et explique pourquoi (coupe, couleur).
- **Pas de couturier** dans Mostyle : on montre seulement ce qui va bien ou moins bien.
- Le scan du corps suit les mêmes règles que les photos de visage : consentement, conservation courte, traitement séparé.
- Interface envisagée : une **garde-robe** où les vêtements sont accrochés sur des cintres, le long d'une tringle. Quand on touche un vêtement, il avance au premier plan et les autres glissent sur les côtés. En faisant glisser, on passe d'un vêtement à l'autre. Le composant 21st.dev correspondant reste à ajouter dans `docs/composants-21st/`, après vérification de sa licence.

## Sécurité des comptes

- **Mot de passe** saisi deux fois. Les règles s'affichent après la première saisie : 8 à 128 caractères, une majuscule, une minuscule, un chiffre, un caractère spécial parmi `. , ; : ! ? @ # $ % & * - _ + = ( ) [ ] { } /`. Refusés : guillemets, apostrophe, accent grave, antislash, `<`, `>` et espaces. Les mêmes règles (`src/lib/mot-de-passe.ts`) seront vérifiées côté serveur.
- Ce ne sont pas ces interdictions qui empêchent les injections SQL : la protection vient des requêtes paramétrées (Prisma) et du hachage des mots de passe (Better Auth). Le mot de passe n'est jamais stocké en clair.
- **Adresse e-mail** : au début, adresses fictives pour les tests. Ensuite, code de confirmation par e-mail, contrôle des adresses par une API, mot de passe oublié, puis clés d'accès (passkeys).
