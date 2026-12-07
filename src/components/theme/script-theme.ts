/*
 * Choix du thème avant le premier affichage (pas de flash blanc).
 * « clair » ou « sombre » si l'utilisateur a choisi, sinon le réglage de l'appareil.
 */
export const CLE_THEME = "mostyle-theme"

export const SCRIPT_THEME = `(function(){try{var t=localStorage.getItem("${CLE_THEME}");var d=t==="sombre"||(t!=="clair"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})()`
