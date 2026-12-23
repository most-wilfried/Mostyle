/*
 * Base de connaissances de l'assistant d'aide (sans IA payante).
 * Chaque sujet a des mots-clés (sans accents, en minuscules) en français et en anglais,
 * une réponse dans chaque langue et, si utile, un lien vers la bonne page.
 * Pour ajouter un sujet : une entrée ici suffit.
 */
import type { Langue } from "@/i18n/config"

type Texte = { question: string; reponse: string; lien?: string }
export type SujetAide = { id: string; motsCles: string[]; fr: Texte; en: Texte }

export const SUJETS: SujetAide[] = [
  {
    id: "essai",
    motsCles: ["essai", "essayer", "tester", "test", "simulation", "photo", "ma tete", "mon visage", "voir sur moi", "try", "try on", "simulate", "on me"],
    fr: {
      question: "Comment essayer une coiffure sur moi ?",
      reponse: "Aujourd'hui, une démonstration avec des portraits d'exemple est disponible sur la page d'accueil. Bientôt, vous pourrez envoyer votre photo, avec votre accord, et voir la coiffure de face, de profil, de dos et de dessus. Les 2 premiers essais seront gratuits.",
      lien: "/essai",
    },
    en: {
      question: "How do I try a hairstyle on me?",
      reponse: "Today, a demo with sample portraits is available on the home page. Soon, you will be able to send your photo, with your consent, and see the style from the front, the sides, the back and the top. The first 2 try-ons will be free.",
      lien: "/essai",
    },
  },
  {
    id: "rendez-vous",
    motsCles: ["rendez-vous", "rendez vous", "rdv", "reserver", "reservation", "prendre", "demande", "booking", "book", "appointment", "reserve"],
    fr: {
      question: "Comment prendre rendez-vous ?",
      reponse: "Ouvrez la page d'un(e) professionnel(le), puis « Écrire et demander un rendez-vous », ou « Je veux cette réalisation » sous un de ses travaux. Dans la conversation, touchez « Proposer un rendez-vous » : prestation, date, heure, lieu. Le ou la professionnel(le) confirme ou refuse, et vous êtes prévenu(e) tout de suite.",
      lien: "/professionnels",
    },
    en: {
      question: "How do I book an appointment?",
      reponse: "Open a professional's page, then “Write and request an appointment”, or “I want this style” under one of their works. In the conversation, tap “Propose an appointment”: service, date, time, place. The professional confirms or declines, and is notified right away.",
      lien: "/professionnels",
    },
  },
  {
    id: "annuler",
    motsCles: ["annuler", "annulation", "decaler", "changer la date", "reporter", "cancel", "reschedule"],
    fr: {
      question: "Comment annuler ou déplacer un rendez-vous ?",
      reponse: "Dans la conversation, sur la carte du rendez-vous, touchez « Annuler ». Pour changer de date, proposez simplement un nouveau rendez-vous dans la même conversation.",
      lien: "/messages",
    },
    en: {
      question: "How do I cancel or move an appointment?",
      reponse: "In the conversation, on the appointment card, tap “Cancel”. To change the date, simply propose a new appointment in the same conversation.",
      lien: "/messages",
    },
  },
  {
    id: "domicile",
    motsCles: ["domicile", "chez moi", "venir", "deplacer", "deplace", "a la maison", "home", "come to me", "travel"],
    fr: {
      question: "Est-ce qu'un(e) professionnel(le) peut venir chez moi ?",
      reponse: "Oui, si son profil indique « Se déplace à domicile ». Sur la page Professionnels, choisissez « À domicile » et utilisez votre position ou votre quartier : vous verrez les professionnel(le)s dont la zone de déplacement vous couvre. Les frais de déplacement sont affichés à part.",
      lien: "/professionnels",
    },
    en: {
      question: "Can a professional come to my home?",
      reponse: "Yes, if their profile says “Comes to your home”. On the Professionals page, choose “At home” and use your location or neighbourhood: you will see the professionals whose travel area covers you. Travel fees are shown separately.",
      lien: "/professionnels",
    },
  },
  {
    id: "proche",
    motsCles: ["proche", "pres de", "autour", "quartier", "position", "localisation", "near", "nearby", "location", "around"],
    fr: {
      question: "Comment trouver un(e) professionnel(le) près de chez moi ?",
      reponse: "Sur la page Professionnels, touchez « Utiliser ma position » ou choisissez votre ville et votre quartier. La liste est triée du plus proche au plus loin. Votre position est arrondie à environ 1 km avant d'être utilisée, et elle n'est jamais enregistrée.",
      lien: "/professionnels",
    },
    en: {
      question: "How do I find a professional near me?",
      reponse: "On the Professionals page, tap “Use my location” or choose your city and neighbourhood. The list is sorted from nearest to farthest. Your location is rounded to about 1 km before it is used, and it is never stored.",
      lien: "/professionnels",
    },
  },
  {
    id: "prix",
    motsCles: ["prix", "tarif", "combien", "cout", "coute", "cher", "fcfa", "discutable", "meches", "price", "cost", "how much", "negotiable"],
    fr: {
      question: "Comment sont fixés les prix ?",
      reponse: "Chaque professionnel(le) fixe le prix de sa main-d'œuvre : « Prix fixe » ou « Discutable », avec ce qui le fait varier (longueur, taille des tresses…). Les mèches et le déplacement sont affichés à part. Vous pouvez proposer un prix dans la conversation.",
      lien: "/professionnels",
    },
    en: {
      question: "How are prices set?",
      reponse: "Each professional sets their labour price: “Fixed price” or “Negotiable”, with what makes it vary (length, braid size…). Extensions and travel are shown separately. You can propose a price in the conversation.",
      lien: "/professionnels",
    },
  },
  {
    id: "paiement",
    motsCles: ["payer", "paiement", "mobile money", "orange money", "momo", "carte", "argent", "pay", "payment", "money"],
    fr: {
      question: "Comment se passe le paiement ?",
      reponse: "Vous payez la prestation directement à votre professionnel(le), en espèces ou par Mobile Money : Mostyle ne prend pas de commission. Plus tard, seuls les essais sur votre photo seront payants, après 2 essais gratuits.",
    },
    en: {
      question: "How does payment work?",
      reponse: "You pay the service directly to the professional, in cash or by Mobile Money: Mostyle takes no commission. Later, only try-ons on your photo will be paid, after 2 free try-ons.",
    },
  },
  {
    id: "devenir-pro",
    motsCles: ["professionnel", "devenir", "coiffeur", "coiffeuse", "barbier", "inscrire mon salon", "salon", "proposer mes services", "become", "hairdresser", "barber", "my salon"],
    fr: {
      question: "Je suis professionnel(le) : comment m'inscrire ?",
      reponse: "Inscrivez-vous en choisissant « Professionnel(le) » : vos prestations, salon ou domicile, ville et quartier. Votre profil reste invisible des client(e)s jusqu'à la vérification de votre identité. Complétez ensuite photo, tarifs, horaires et réalisations.",
      lien: "/inscription?role=professionnel",
    },
    en: {
      question: "I'm a professional: how do I sign up?",
      reponse: "Sign up choosing “Professional”: your services, salon or home, city and neighbourhood. Your profile stays hidden from clients until your identity is verified. Then add your photo, prices, hours and work.",
      lien: "/inscription?role=professionnel",
    },
  },
  {
    id: "profil-pro",
    motsCles: ["completer", "mon profil", "horaires", "photo de profil", "presentation", "mes tarifs", "visible", "opening hours", "my profile", "my prices"],
    fr: {
      question: "Comment compléter mon profil professionnel ?",
      reponse: "Dans votre espace, ouvrez « Mon profil professionnel » : photo, présentation, tarifs par prestation, horaires et frais de déplacement. Votre espace indique le pourcentage déjà rempli.",
      lien: "/espace-pro/profil",
    },
    en: {
      question: "How do I complete my professional profile?",
      reponse: "In your space, open “My professional profile”: photo, about, prices per service, opening hours and travel fee. Your space shows how complete it is.",
      lien: "/espace-pro/profil",
    },
  },
  {
    id: "realisations",
    motsCles: ["realisation", "realisations", "catalogue", "mes travaux", "photos de mes", "portfolio", "my work", "vues", "angles"],
    fr: {
      question: "Comment ajouter mes réalisations ?",
      reponse: "Dans « Mes réalisations », ajoutez une photo par vue : pour une coiffure, la face (obligatoire), les profils, le dos et le dessus ; pour des ongles, la main. Confirmez avoir l'accord écrit de la personne photographiée.",
      lien: "/espace-pro/realisations",
    },
    en: {
      question: "How do I add my work?",
      reponse: "In “My work”, add one photo per view: for a hairstyle, the front (required), the sides, the back and the top; for nails, the hand. Confirm you have the written consent of the person in the photo.",
      lien: "/espace-pro/realisations",
    },
  },
  {
    id: "notifications",
    motsCles: ["notification", "notifications", "prevenu", "alerte", "whatsapp", "sms", "notified", "alert"],
    fr: {
      question: "Comment être prévenu(e) d'une demande ou d'un message ?",
      reponse: "Dans votre espace ou dans « Mon compte », touchez « Activer » dans « Notifications sur cet appareil » : c'est gratuit. La cloche en haut de la page montre aussi les messages non lus. Vous êtes aussi prévenu(e) par e-mail, sauf si vous l'avez désactivé dans « Mon compte ». Mostyle ne donne jamais votre numéro aux autres : les numéros s'échangent seulement après un rendez-vous confirmé, si vous le voulez.",
      lien: "/compte",
    },
    en: {
      question: "How do I get notified of a request or a message?",
      reponse: "In your space or in “My account”, tap “Turn on” under “Notifications on this device”: it's free. The bell at the top also shows unread messages. You are also notified by email, unless you turned it off in “My account”. Mostyle never gives your number to others: numbers are only exchanged after a confirmed appointment, if you wish.",
      lien: "/compte",
    },
  },
  {
    id: "mot-de-passe",
    motsCles: ["mot de passe", "mdp", "oublie", "changer mon mot", "password", "forgot", "reset"],
    fr: {
      question: "Comment changer mon mot de passe ?",
      reponse: "Dans « Mon compte », partie Sécurité : mot de passe actuel, puis le nouveau deux fois. Mot de passe oublié : la récupération par e-mail arrive bientôt ; en attendant, écrivez à l'équipe.",
      lien: "/compte",
    },
    en: {
      question: "How do I change my password?",
      reponse: "In “My account”, Security section: current password, then the new one twice. Forgotten password: email recovery is coming soon; meanwhile, write to the team.",
      lien: "/compte",
    },
  },
  {
    id: "compte",
    motsCles: ["modifier", "mon nom", "telephone", "numero", "mes informations", "mon compte", "compte", "edit", "account", "phone", "my details"],
    fr: {
      question: "Comment modifier mes informations ?",
      reponse: "Ouvrez « Mon compte » (roue dentée en haut, ou le menu) : prénom, nom, téléphone, genre et ville se modifient. L'adresse e-mail se changera bientôt, avec un code de confirmation.",
      lien: "/compte",
    },
    en: {
      question: "How do I edit my details?",
      reponse: "Open “My account” (gear at the top, or the menu): first name, last name, phone, gender and city can be changed. The email address will be changeable soon, with a confirmation code.",
      lien: "/compte",
    },
  },
  {
    id: "messagerie",
    motsCles: ["message", "messages", "messagerie", "discuter", "conversation", "chat", "ecrire", "write", "talk"],
    fr: {
      question: "Comment fonctionne la messagerie ?",
      reponse: "Chaque échange avec un(e) professionnel(le) a sa conversation, avec les rendez-vous et les rappels. Les messages sont conservés ; l'équipe peut les lire seulement en cas de signalement, de litige ou d'alerte de sécurité.",
      lien: "/messages",
    },
    en: {
      question: "How does messaging work?",
      reponse: "Each exchange with a professional has its own conversation, with appointments and reminders. Messages are kept; the team can read them only in case of a report, a dispute or a safety alert.",
      lien: "/messages",
    },
  },
  {
    id: "securite",
    motsCles: ["securite", "confiance", "verifie", "identite", "arnaque", "danger", "sur", "safe", "safety", "trust", "verified", "scam"],
    fr: {
      question: "Les professionnels sont-ils vérifiés ?",
      reponse: "Un(e) professionnel(le) reste invisible tant que son profil n'est pas validé. La vérification d'identité (pièce et visage) arrive bientôt, et sera obligatoire pour les prestations à domicile. En cas de problème, écrivez à l'équipe.",
      lien: "/contact",
    },
    en: {
      question: "Are professionals verified?",
      reponse: "A professional stays hidden until their profile is approved. Identity verification (ID and face) is coming soon, and will be required for home services. If there's a problem, write to the team.",
      lien: "/contact",
    },
  },
  {
    id: "donnees",
    motsCles: ["donnees", "vie privee", "supprimer mon compte", "suppression", "mes photos", "privacy", "data", "delete my account"],
    fr: {
      question: "Que deviennent mes données et mes photos ?",
      reponse: "Les photos sont réencodées sans leurs informations cachées (dont la position GPS). Les photos d'essai serviront seulement à l'essai, avec votre accord. Pour une copie de vos données ou supprimer votre compte, écrivez-nous.",
      lien: "/confidentialite",
    },
    en: {
      question: "What happens to my data and photos?",
      reponse: "Photos are re-encoded without their hidden information (including GPS location). Try-on photos will only be used for the try-on, with your consent. For a copy of your data or to delete your account, write to us.",
      lien: "/confidentialite",
    },
  },
  {
    id: "autres-prestations",
    motsCles: ["ongles", "manucure", "pedicure", "maquillage", "microblading", "sourcils", "cils", "nails", "make-up", "makeup", "brows", "lashes"],
    fr: {
      question: "Mostyle, ce n'est que la coiffure ?",
      reponse: "Non : barbier, manucure, pédicure, pose d'ongles, maquillage, microblading, cils, soins du visage, épilation et massage. Les essais d'ongles (une main), de maquillage et de sourcils (le visage de face) arriveront après la coiffure.",
      lien: "/#prestations",
    },
    en: {
      question: "Is Mostyle only about hair?",
      reponse: "No: barbering, manicure, pedicure, nails, make-up, microblading, lashes, facials, hair removal and massage. Nail try-ons (one hand), make-up and brows (the face) will come after hairstyles.",
      lien: "/#prestations",
    },
  },
  {
    id: "contact",
    motsCles: ["contact", "equipe", "humain", "parler a quelqu", "probleme", "signaler", "aide", "team", "human", "problem", "report", "help"],
    fr: { question: "Comment contacter l'équipe ?", reponse: "Écrivez-nous depuis la page Contact : nous répondons dès que possible.", lien: "/contact" },
    en: { question: "How do I contact the team?", reponse: "Write to us from the Contact page: we reply as soon as we can.", lien: "/contact" },
  },
]

/** Suggestions selon la page où se trouve la personne. */
export function suggestionsPour(chemin: string): string[] {
  if (chemin.startsWith("/espace-pro")) return ["profil-pro", "realisations", "notifications", "rendez-vous"]
  if (chemin.startsWith("/espace-client")) return ["rendez-vous", "notifications", "domicile", "prix"]
  if (chemin.startsWith("/messages")) return ["rendez-vous", "annuler", "notifications", "messagerie"]
  if (chemin.startsWith("/compte")) return ["compte", "mot-de-passe", "notifications", "donnees"]
  if (chemin.startsWith("/admin")) return ["securite", "devenir-pro", "notifications", "contact"]
  if (chemin.startsWith("/professionnels") || chemin.startsWith("/pro/")) return ["proche", "rendez-vous", "domicile", "prix"]
  if (chemin.startsWith("/inscription") || chemin.startsWith("/connexion")) return ["devenir-pro", "mot-de-passe", "donnees", "securite"]
  return ["essai", "rendez-vous", "prix", "devenir-pro"]
}

const normaliser = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()

const SALUTATIONS = ["bonjour", "bonsoir", "salut", "coucou", "hello", "hi", "hey", "merci", "thanks", "thank you"]

/** Trouve le sujet le plus proche d'une question (mots-clés pondérés par leur longueur). */
export function repondre(question: string): { type: "salutation" } | { type: "sujet"; sujet: SujetAide } | { type: "inconnu" } {
  const q = ` ${normaliser(question)} `
  if (!q.trim()) return { type: "inconnu" }
  let meilleur: SujetAide | null = null
  let score = 0
  for (const s of SUJETS) {
    let points = 0
    for (const m of s.motsCles) if (q.includes(` ${m}`) || q.includes(`${m} `)) points += m.length > 6 ? 2 : 1
    if (points > score) {
      score = points
      meilleur = s
    }
  }
  if (meilleur) return { type: "sujet", sujet: meilleur }
  if (SALUTATIONS.some((m) => q.includes(` ${m} `))) return { type: "salutation" }
  return { type: "inconnu" }
}

export const texteSujet = (s: SujetAide, langue: Langue) => (langue === "fr" ? s.fr : s.en)
