import { DELAI_PLI_GRATUIT_DEMO_MS, DELAI_PLI_GRATUIT_MS, QUIZ } from "./config";
import { ErreurJeu } from "./erreurs";

/**
 * Plis : un pli gratuit non cumulable (disponible quand l'horloge dépasse `prochainPliGratuit`)
 * et des plis gagnés au quiz (`plisDisponibles`). Aucun pli ne s'achète.
 */
export interface StockPlis {
  plisDisponibles: number;
  /** Instant (ms) à partir duquel le pli gratuit est disponible. */
  prochainPliGratuit: number;
}

export function delaiPliGratuit(demo: boolean): number {
  return demo ? DELAI_PLI_GRATUIT_DEMO_MS : DELAI_PLI_GRATUIT_MS;
}

export function pliGratuitDisponible(stock: StockPlis, maintenant: number): boolean {
  return maintenant >= stock.prochainPliGratuit;
}

export function plisOuvrables(stock: StockPlis, maintenant: number): number {
  return stock.plisDisponibles + (pliGratuitDisponible(stock, maintenant) ? 1 : 0);
}

/** Consomme un pli, le gratuit en priorité, et relance le compte à rebours du suivant. */
export function consommerPli(
  stock: StockPlis,
  maintenant: number,
  demo: boolean,
): StockPlis & { source: "gratuit" | "gagne" } {
  if (pliGratuitDisponible(stock, maintenant)) {
    return { plisDisponibles: stock.plisDisponibles, prochainPliGratuit: maintenant + delaiPliGratuit(demo), source: "gratuit" };
  }
  if (stock.plisDisponibles > 0) {
    return { plisDisponibles: stock.plisDisponibles - 1, prochainPliGratuit: stock.prochainPliGratuit, source: "gagne" };
  }
  throw new ErreurJeu("Aucun booster disponible pour le moment.");
}

/** Date locale au format AAAA-MM-JJ, pour compter les quiz du jour. */
export function jourLocal(ms: number): string {
  const d = new Date(ms);
  const deux = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
}

export interface QuizDuJour {
  date: string;
  joues: number;
}

export function quizRestants(quizDuJour: QuizDuJour, maintenant: number, demo: boolean): number {
  if (demo) return Infinity;
  const joues = quizDuJour.date === jourLocal(maintenant) ? quizDuJour.joues : 0;
  return Math.max(0, QUIZ.parJour - joues);
}

export function recompenseQuiz(bonnesReponses: number): { tampons: number; pli: boolean } {
  if (!Number.isInteger(bonnesReponses) || bonnesReponses < 0 || bonnesReponses > QUIZ.questions) {
    throw new ErreurJeu("Score de quiz invalide.");
  }
  return { tampons: QUIZ.tampons[bonnesReponses] ?? 0, pli: bonnesReponses >= QUIZ.seuilReussite };
}

/** Enregistre un quiz terminé : met à jour le quota du jour, les tampons et les plis gagnés. */
export function enregistrerQuiz(
  etat: { tampons: number; plisDisponibles: number; quizDuJour: QuizDuJour },
  bonnesReponses: number,
  maintenant: number,
  demo: boolean,
) {
  if (quizRestants(etat.quizDuJour, maintenant, demo) <= 0) {
    throw new ErreurJeu("Vous avez joué vos 3 quiz du jour. Revenez demain.");
  }
  const { tampons, pli } = recompenseQuiz(bonnesReponses);
  const jour = jourLocal(maintenant);
  const joues = etat.quizDuJour.date === jour ? etat.quizDuJour.joues : 0;
  return {
    tampons: etat.tampons + tampons,
    plisDisponibles: etat.plisDisponibles + (pli ? 1 : 0),
    quizDuJour: { date: jour, joues: joues + 1 },
    gain: { tampons, pli },
  };
}
