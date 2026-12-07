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
export function tirerQuestions(rng: Rng, ids: readonly string[], dejaVues: readonly string[] = [], n = QUIZ.questions): string[] {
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
