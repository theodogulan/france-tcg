import { describe, expect, it } from "vitest";
import { DELAI_PLI_GRATUIT_DEMO_MS, DELAI_PLI_GRATUIT_MS } from "./config";
import { consommerPli, enregistrerQuiz, plisOuvrables, quizRestants, recompenseQuiz } from "./economie";
import { ErreurJeu } from "./erreurs";

const T0 = new Date(2026, 11, 7, 10, 0).getTime();
const HEURE = 3_600_000;

describe("plis", () => {
  it("consomme le pli gratuit en priorité et relance le compte à rebours de 24 heures", () => {
    const r = consommerPli({ plisDisponibles: 2, prochainPliGratuit: T0 }, T0, false);
    expect(r).toEqual({ plisDisponibles: 2, prochainPliGratuit: T0 + DELAI_PLI_GRATUIT_MS, source: "gratuit" });
  });

  it("puise ensuite dans les plis gagnés", () => {
    const r = consommerPli({ plisDisponibles: 2, prochainPliGratuit: T0 + HEURE }, T0, false);
    expect(r.source).toBe("gagne");
    expect(r.plisDisponibles).toBe(1);
  });

  it("refuse d'ouvrir sans pli disponible : aucun pli ne s'achète", () => {
    expect(() => consommerPli({ plisDisponibles: 0, prochainPliGratuit: T0 + HEURE }, T0, false)).toThrow(ErreurJeu);
  });

  it("ne cumule pas les plis gratuits, même après plusieurs jours d'absence", () => {
    expect(plisOuvrables({ plisDisponibles: 0, prochainPliGratuit: T0 }, T0 + 5 * 24 * HEURE)).toBe(1);
  });

  it("offre un pli gratuit toutes les 2 minutes en mode démo", () => {
    expect(consommerPli({ plisDisponibles: 0, prochainPliGratuit: T0 }, T0, true).prochainPliGratuit).toBe(
      T0 + DELAI_PLI_GRATUIT_DEMO_MS,
    );
  });
});

describe("quiz et tampons", () => {
  it("applique le barème : 20 tampons et un pli pour 3/4, 40 tampons et un pli pour 4/4, rien en dessous", () => {
    expect(recompenseQuiz(4)).toEqual({ tampons: 40, pli: true });
    expect(recompenseQuiz(3)).toEqual({ tampons: 20, pli: true });
    expect(recompenseQuiz(2)).toEqual({ tampons: 0, pli: false });
    expect(recompenseQuiz(0)).toEqual({ tampons: 0, pli: false });
    expect(() => recompenseQuiz(5)).toThrow(ErreurJeu);
  });

  it("limite à 3 quiz par jour et remet le compteur à zéro le lendemain", () => {
    let etat = { tampons: 0, plisDisponibles: 0, quizDuJour: { date: "", joues: 0 } };
    for (let i = 0; i < 3; i++) etat = enregistrerQuiz(etat, 4, T0 + i * HEURE, false);
    expect(etat.tampons).toBe(120);
    expect(etat.plisDisponibles).toBe(3);
    expect(quizRestants(etat.quizDuJour, T0 + 4 * HEURE, false)).toBe(0);
    expect(() => enregistrerQuiz(etat, 4, T0 + 4 * HEURE, false)).toThrow(ErreurJeu);
    expect(quizRestants(etat.quizDuJour, T0 + 24 * HEURE, false)).toBe(3);
  });

  it("lève la limite en mode démo", () => {
    const etat = { tampons: 0, plisDisponibles: 0, quizDuJour: { date: "2026-12-07", joues: 3 } };
    expect(() => enregistrerQuiz(etat, 3, T0, true)).not.toThrow();
  });
});
