import type { QuestionQuiz } from "../../data/personnalites";
import type { Heros } from "./CarteHeros";
import donnees from "./heros.json";

/** Contenus de la collection « Héros de BD » : accès et questions de quiz. */

export const HEROS = donnees.heros as Heros[];
export const IDS_HEROS = HEROS.map((h) => h.id);

const parId = new Map(HEROS.map((h) => [h.id, h]));

export function heros(id: string): Heros | undefined {
  return parId.get(id);
}

export const FAMILLES_HEROS = [
  { id: "pionniers", libelle: "Les pionniers (domaine public)" },
  { id: "inventes", libelle: "Les héros inventés" },
] as const;

export function familleHeros(h: Heros): "pionniers" | "inventes" {
  return h.statut === "domaine-public" ? "pionniers" : "inventes";
}

/** Petit hachage stable, pour placer la bonne réponse sans aléa. */
function hachage(texte: string): number {
  let h = 0;
  for (const c of texte) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/** Question à 4 choix : la bonne réponse et 3 leurres pris dans `autres`, sans doublon, à une place stable. */
function question(cle: string, enonce: string, bonne: string, autres: readonly string[]): QuestionQuiz {
  const leurres = [...new Set(autres.filter((a) => a !== bonne))];
  const depart = hachage(cle) % Math.max(1, leurres.length);
  const choisis = Array.from({ length: 3 }, (_, i) => leurres[(depart + i) % leurres.length]!);
  const place = hachage(`${cle}#place`) % 4;
  const choix = [...choisis];
  choix.splice(place, 0, bonne);
  return { question: enonce, choix, reponse: place, aRelire: true };
}

/**
 * Deux questions par héros, construites à partir des champs de la carte (rien d'autre n'est affirmé).
 * Pionniers : créateur et année de première apparition, vérifiés. Héros inventés : signe distinctif et atout de la carte.
 */
export function questionsHeros(h: Heros): QuestionQuiz[] {
  if (h.statut === "domaine-public") {
    const pionniers = HEROS.filter((x) => x.statut === "domaine-public");
    const createurs = pionniers.map((x) => x.createur);
    const annees = [...new Set(pionniers.map((x) => String(x.premiereApparition)))];
    return [
      question(`${h.id}#0`, `Qui a créé ${h.nom} ?`, h.createur, createurs),
      question(`${h.id}#1`, `En quelle année paraît la première histoire de ${h.nom} ?`, String(h.premiereApparition), annees),
    ];
  }
  const inventes = HEROS.filter((x) => x.statut === "invente");
  return [
    question(`${h.id}#0`, `Quel est le signe distinctif de ${h.nom} ?`, h.signeDistinctif, inventes.map((x) => x.signeDistinctif)),
    question(`${h.id}#1`, `Quel est l'atout de ${h.nom} ?`, h.atout, inventes.map((x) => x.atout)),
  ];
}

/** Phrase affichée après la réponse au quiz, tirée de la carte. */
export function accrocheHeros(h: Heros): string {
  return h.statut === "domaine-public"
    ? `${h.nom}, personnage de ${h.createur} : première apparition dans ${h.premierePublication} en ${h.premiereApparition}.`
    : `${h.nom} est un héros inventé pour la maquette. Sa devise : « ${h.devise} »`;
}
