/* Questions fréquentes. Aucune fonction n'est annoncée comme disponible si elle ne l'est pas. */

import type { Langue } from "@/i18n/config"

type Question = { question: string; reponse: string }

export const QUESTIONS: Record<Langue, Question[]> = {
  fr: [
    {
      question: "Combien coûte une prestation ?",
      reponse:
        "Chaque professionnel fixe le prix de sa main-d'œuvre pour chaque coiffure. Il indique s'il est fixe ou discutable, et selon quels critères : longueur, taille des tresses, mèches fournies ou non. Les mèches et le déplacement sont affichés à part. Les prix visibles aujourd'hui sont des exemples.",
    },
    {
      question: "Le résultat de l'essai sera-t-il exactement le même ?",
      reponse:
        "Non. L'essai est une simulation qui aide à choisir. Le rendu réel dépend de vos cheveux, de leur longueur et du savoir-faire du professionnel. Chaque résultat portera la mention « Simulation ».",
    },
    {
      question: "Que devient ma photo ?",
      reponse:
        "L'essai avec votre propre photo n'est pas encore ouvert. Quand il le sera, votre accord sera demandé avant tout envoi, la photo servira seulement à l'essai et sera supprimée rapidement, sauf si vous choisissez de la garder.",
    },
    {
      question: "Comment prendre rendez-vous ?",
      reponse:
        "Vous choisirez un professionnel, puis vous enverrez une demande avec la prestation, la date et le lieu. Vous pourrez discuter et proposer un prix dans le chat. Les demandes ne sont pas encore ouvertes : le site est en préparation.",
    },
    {
      question: "Un professionnel peut-il venir chez moi ?",
      reponse:
        "Certains professionnels indiquent qu'ils se déplacent. Les prestations à domicile ouvriront plus tard, avec une identité vérifiée des deux côtés et une équipe joignable pendant la prestation.",
    },
  ],
  en: [
    {
      question: "How much does a service cost?",
      reponse:
        "Each professional sets their labour price for each hairstyle. They say whether it is fixed or negotiable, and on which criteria: length, braid size, extensions provided or not. Extensions and travel are shown separately. The prices visible today are examples.",
    },
    {
      question: "Will the result be exactly like the try-on?",
      reponse:
        "No. The try-on is a simulation that helps you choose. The real result depends on your hair, its length and the professional's skill. Every result will be labelled “Simulation”.",
    },
    {
      question: "What happens to my photo?",
      reponse:
        "Trying styles on your own photo is not open yet. When it is, your consent will be asked before any upload, the photo will only be used for the try-on and will be deleted quickly, unless you choose to keep it.",
    },
    {
      question: "How do I book an appointment?",
      reponse:
        "You will choose a professional, then send a request with the service, date and place. You will be able to chat and suggest a price. Requests are not open yet: the site is in preparation.",
    },
    {
      question: "Can a professional come to my home?",
      reponse:
        "Some professionals say they travel. Home services will open later, with verified identities on both sides and a team reachable during the appointment.",
    },
  ],
}
