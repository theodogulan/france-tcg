import type { CollectionId } from "../registre";

/** Pictogrammes de véhicules disponibles sur un permis. */
export type Picto = "diligence" | "velo" | "auto" | "fusee";

/**
 * Contenu fictif d'un permis de conduire. Ces trois champs sont imaginés pour le jeu :
 * ils ne disent rien de la vie réelle du personnage, et un permis n'est jamais attribué à une personnalité sur la foi d'une source.
 */
export interface ContenuPermis {
  vehicule: string;
  destination: string;
  specialite: string;
  /** Pictogrammes affichés, du plus important au moins important. */
  pictos: Picto[];
}

/**
 * Exemples de démonstration, isolés : aucun permis n'est obtenable en booster (aucune règle d'obtention n'existe encore),
 * ils n'entrent ni dans les totaux ni dans la progression des collections.
 */
export interface PermisDemo extends ContenuPermis {
  collection: Exclude<CollectionId, "france98">;
  /** Identifiant de la personnalité ou du héros, dont on réutilise le portrait, le numéro et la couleur. */
  ref: string;
}

export const PERMIS_DEMO: PermisDemo[] = [
  { collection: "pantheon", ref: "voltaire", vehicule: "Carrosse à lanternes", destination: "Une bonne bibliothèque", specialite: "Les demi-tours élégants", pictos: ["diligence", "velo"] },
  { collection: "pantheon", ref: "marie-curie", vehicule: "Vélocipède lumineux", destination: "Le laboratoire", specialite: "Le freinage en douceur", pictos: ["velo", "auto"] },
  { collection: "bd", ref: "becassine", vehicule: "Voiturette à pédales", destination: "Le marché du village", specialite: "Les créneaux audacieux", pictos: ["auto", "velo"] },
  { collection: "bd", ref: "sixtine-vermeil", vehicule: "Coupé aux phares éteints", destination: "Une filature discrète", specialite: "Les virages en épingle", pictos: ["auto", "fusee"] },
];
