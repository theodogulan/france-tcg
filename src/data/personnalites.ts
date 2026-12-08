import type { AdresseFictive } from "./adresse";
import donnees from "./personnalites.json";

/** Contenus du corpus : types et accès. La logique de jeu (src/game) n'en dépend pas, elle ne manipule que les identifiants. */

export type FamilleId = "lumieres" | "lettres" | "sciences" | "republique" | "resistance";
export type GabaritId = "ancien-regime" | "passeport-signalement" | "avant-guerre" | "cartonnee";

export interface TexteARelire {
  texte: string;
  aRelire: boolean;
}

export interface QuestionQuiz {
  question: string;
  choix: string[];
  /** Index de la bonne réponse dans `choix`. */
  reponse: number;
  aRelire: boolean;
}

export interface Personnalite {
  id: string;
  nom: string;
  vie: string;
  entreePantheon: number;
  /** Date de la cérémonie d'entrée (AAAA-MM-JJ), utilisée comme date de délivrance du titre. */
  dateEntree: string;
  famille: FamilleId;
  gabarit: GabaritId;
  /** « etranger » : carte d'étranger, pour Missak et Mélinée Manouchian. */
  variante?: "etranger";
  numero: string;
  /** Adresse fictive, propre au personnage et commune à tous ses documents. */
  adresse: AdresseFictive;
  /** Illustration finale (SVG ou image locale), à fournir. Absente : emplacement « Effigie à graver ». */
  portrait?: string;
  etatCivil: {
    nom: string;
    prenoms: string;
    nomNaissance?: string;
    dit?: string;
    naissance: { date: string; lieu: string };
    qualite: string;
    aRelire: boolean;
  };
  signalement: Record<"taille" | "cheveux" | "yeux" | "nez" | "visage" | "signesParticuliers", string>;
  accroche: TexteARelire;
  bio: TexteARelire;
  anecdote: TexteARelire;
  archive: { titre: string; extrait: string; source: string; licence: string; aRelire: boolean } | null;
  quiz: QuestionQuiz[];
}

export const FAMILLES = donnees.familles as { id: FamilleId; libelle: string }[];
export const GABARITS = donnees.gabarits as { id: GabaritId; libelle: string; periode: string }[];
export const PERSONNALITES = donnees.personnalites as Personnalite[];

const parId = new Map(PERSONNALITES.map((p) => [p.id, p]));

export function personnalite(id: string): Personnalite | undefined {
  return parId.get(id);
}

export function libelleFamille(id: FamilleId): string {
  return FAMILLES.find((f) => f.id === id)?.libelle ?? id;
}

/** Date au format « 1er juin 1885 ». */
export function dateLongue(iso: string): string {
  const [a, m, j] = iso.split("-").map(Number);
  const mois = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  return `${j === 1 ? "1er" : j} ${mois[(m ?? 1) - 1]} ${a}`;
}
