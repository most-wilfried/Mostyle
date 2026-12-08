/*
 * Règles des mots de passe, partagées entre le navigateur (aide immédiate) et le serveur
 * (vérification définitive, à l'étape des comptes). Ne jamais se fier au seul navigateur.
 *
 * Rappel de sécurité : ce n'est pas l'interdiction des guillemets qui protège des
 * injections SQL. La protection vient des requêtes paramétrées (Prisma) et du hachage :
 * le mot de passe n'est jamais écrit tel quel dans une requête ni dans la base.
 * Les caractères interdits ci-dessous sont une précaution supplémentaire, choisie pour
 * éviter les erreurs de saisie et les caractères sensibles dans les journaux.
 */

export const LONGUEUR_MIN = 8
/** Limite haute : évite qu'un mot de passe géant ralentisse le hachage (attaque par saturation). */
export const LONGUEUR_MAX = 128

/** Caractères spéciaux autorisés, affichés tels quels à l'utilisateur. */
export const SPECIAUX_AUTORISES = ". , ; : ! ? @ # $ % & * - _ + = ( ) [ ] { } /"
/* Tout autre caractère est refusé, notamment ' " ` \ < > et les espaces. Seuls les caractères acceptés sont montrés à l'utilisateur. */

const SPECIAL = /[.,;:!?@#$%&*\-_+=()[\]{}/]/
/** Seuls caractères acceptés : lettres sans accent, chiffres et spéciaux autorisés. */
const AUTORISES = /^[A-Za-z0-9.,;:!?@#$%&*\-_+=()[\]{}/]*$/

export type RegleMotDePasse = "longueur" | "majuscule" | "minuscule" | "chiffre" | "special" | "autorises"

export const REGLES: RegleMotDePasse[] = ["longueur", "majuscule", "minuscule", "chiffre", "special", "autorises"]

/** Pour chaque règle, vrai si elle est respectée. */
export function verifierMotDePasse(mdp: string): Record<RegleMotDePasse, boolean> {
  return {
    longueur: mdp.length >= LONGUEUR_MIN && mdp.length <= LONGUEUR_MAX,
    majuscule: /[A-Z]/.test(mdp),
    minuscule: /[a-z]/.test(mdp),
    chiffre: /[0-9]/.test(mdp),
    special: SPECIAL.test(mdp),
    autorises: mdp.length > 0 && AUTORISES.test(mdp),
  }
}

export const motDePasseValide = (mdp: string) => Object.values(verifierMotDePasse(mdp)).every(Boolean)
