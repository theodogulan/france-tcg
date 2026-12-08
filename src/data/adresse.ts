/**
 * Adresse fictive d'un personnage : élément narratif du jeu, jamais un domicile présenté comme authentique.
 * Stockée dans les données du personnage (pas de génération au rendu) et partagée par tous ses documents et variantes.
 * Deux lignes : la voie, puis la commune imaginaire. Pas de code postal.
 */
export interface AdresseFictive {
  voie: string;
  commune: string;
}

export const LIBELLE_ADRESSE = "Adresse fictive";

/** Forme texte pour les descriptions accessibles : « 7, rue des Salons Éclairés, Mont-Clairet ». */
export function adresseEnTexte(a: AdresseFictive): string {
  return `${a.voie}, ${a.commune}`;
}
