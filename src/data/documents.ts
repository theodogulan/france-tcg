/**
 * Type de document : ce que la carte représente. Distinct de la collection (Panthéon, Héros de BD)
 * et de la rareté (Commune, Illustrée, Holographique, Légendaire).
 */
export const TYPES_DOCUMENT = ["identite", "permis", "passeport"] as const;
export type TypeDocument = (typeof TYPES_DOCUMENT)[number];

export const LIBELLES_DOCUMENT: Record<TypeDocument, string> = {
  identite: "Carte d'identité",
  permis: "Permis de conduire",
  passeport: "Passeport",
};
