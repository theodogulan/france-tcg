import { QUIZ } from "./config";
import type { Rng } from "./rng";

/**
 * Tirage des questions de quiz. Une question est identifiée par « personnalite#index ».
 * Les contenus (énoncés, choix, bonne réponse) restent dans src/data ; ici, seulement le choix des questions.
 */

export const QUESTIONS_PAR_PERSONNALITE = 2;
/** Nombre de questions récentes que le tirage évite de reposer. */
export const MEMOIRE_QUESTIONS = 16;

export function identifiantsQuestions(ids: readonly string[], parPersonnalite = QUESTIONS_PAR_PERSONNALITE): string[] {
  return ids.flatMap((id) => Array.from({ length: parPersonnalite }, (_, i) => `${id}#${i}`));
}

export function decomposer(question: string): { personnaliteId: string; index: number } {
  const [personnaliteId = "", index = "0"] = question.split("#");
  return { personnaliteId, index: Number(index) };
}

/**
 * Tire `n` questions portant sur `n` personnalités différentes, en évitant si possible les questions déjà vues récemment.
 */
export function tirerQuestions(
  rng: Rng,
  ids: readonly string[],
  dejaVues: readonly string[] = [],
  n = QUIZ.questions,
  groupes?: readonly (readonly string[])[],
): string[] {
  if (groupes && groupes.length > 1) return tirerQuestionsMixtes(rng, groupes, dejaVues, n);
  const vues = new Set(dejaVues);
  const toutes = identifiantsQuestions(ids);
  const neuves = toutes.filter((q) => !vues.has(q));
  const reserve = neuves.length >= n * QUESTIONS_PAR_PERSONNALITE ? neuves : toutes;

  // Mélange de Fisher-Yates, reproductible avec la graine.
  const melange = [...reserve];
  for (let i = melange.length - 1; i > 0; i--) {
    const j = rng.entier(i + 1);
    [melange[i], melange[j]] = [melange[j]!, melange[i]!];
  }

  const choisies: string[] = [];
  const personnes = new Set<string>();
  for (const q of melange) {
    const { personnaliteId } = decomposer(q);
    if (personnes.has(personnaliteId)) continue;
    personnes.add(personnaliteId);
    choisies.push(q);
    if (choisies.length === n) break;
  }
  return choisies;
}

/**
 * Quiz mêlant plusieurs collections : chaque question est d'abord attribuée à une collection tirée au hasard
 * (chacune a la même chance, quelle que soit sa taille), puis choisie dans cette collection parmi les questions
 * non vues récemment. Toujours `n` personnages différents, tant que les collections en offrent assez.
 */
function tirerQuestionsMixtes(rng: Rng, groupes: readonly (readonly string[])[], dejaVues: readonly string[], n: number): string[] {
  const vues = new Set(dejaVues);
  const melanger = (liste: string[]) => {
    for (let i = liste.length - 1; i > 0; i--) {
      const j = rng.entier(i + 1);
      [liste[i], liste[j]] = [liste[j]!, liste[i]!];
    }
    return liste;
  };
  const piles = groupes.map((ids) => {
    const toutes = identifiantsQuestions(ids);
    const neuves = toutes.filter((q) => !vues.has(q));
    return melanger([...(neuves.length >= QUESTIONS_PAR_PERSONNALITE ? neuves : toutes)]);
  });
  const choisies: string[] = [];
  const personnes = new Set<string>();
  while (choisies.length < n && piles.some((p) => p.length > 0)) {
    const vivantes = piles.filter((p) => p.length > 0);
    const pile = vivantes[rng.entier(vivantes.length)]!;
    const q = pile.pop()!;
    // France 98 a deux documents par joueur : le joueur compte une fois.
    const personnage = decomposer(q).personnaliteId.replace(/-(cni|passeport)$/, "");
    if (personnes.has(personnage)) continue;
    personnes.add(personnage);
    choisies.push(q);
  }
  return choisies;
}
