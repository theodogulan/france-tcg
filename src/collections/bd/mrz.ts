/**
 * Bande humoristique « façon MRZ » de la collection BD. Elle n'en suit volontairement pas le format :
 * aucun type de document ni code pays en tête, aucun chiffre de contrôle, et des lignes de 28 caractères
 * (les formats officiels en comptent 30, 36 ou 44). Elle ne peut pas être lue comme une vraie zone de lecture automatique.
 */
export const LONGUEUR_LIGNE = 28;

export function enLigne(texte: string, longueur = LONGUEUR_LIGNE): string {
  const brut = texte
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "<");
  return brut.slice(0, longueur).padEnd(longueur, "<");
}

export function bandeHumoristique(h: { nom: string; prenom: string; blagueMrz: string }): [string, string] {
  return [enLigne(`HEROS BD ${h.nom}  ${h.prenom}`), enLigne(h.blagueMrz)];
}
