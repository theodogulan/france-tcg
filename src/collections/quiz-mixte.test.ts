import { describe, expect, it } from "vitest";
import { QUIZ } from "../game/config";
import { decomposer, tirerQuestions } from "../game/quiz";
import { creerRng } from "../game/rng";
import { collectionDe, COLLECTIONS, ORDRE_COLLECTIONS } from "./registre";
import { commencerQuiz, magasin } from "../state/jeu";

const groupes = ORDRE_COLLECTIONS.map((c) => COLLECTIONS[c].ids);
const tous = groupes.flat();

describe("quiz mêlant les trois collections", () => {
  it("tire 4 questions valides sur 4 personnages différents, reproductibles", () => {
    for (let graine = 1; graine <= 300; graine++) {
      const q = tirerQuestions(creerRng(graine), tous, [], QUIZ.questions, groupes);
      expect(q).toHaveLength(QUIZ.questions);
      const persos = q.map((x) => decomposer(x).personnaliteId.replace(/-(cni|passeport)$/, ""));
      expect(new Set(persos).size).toBe(QUIZ.questions);
      for (const x of q) {
        const { personnaliteId, index } = decomposer(x);
        const def = collectionDe(personnaliteId);
        expect(def, x).toBeDefined();
        const question = def!.question(personnaliteId, index);
        expect(question?.choix[question.reponse], x).toBeTruthy();
      }
      expect(tirerQuestions(creerRng(graine), tous, [], QUIZ.questions, groupes)).toEqual(q);
    }
  });

  it("chaque collection est interrogée avec une fréquence comparable, quelle que soit sa taille", () => {
    const compte = { pantheon: 0, bd: 0, france98: 0 };
    for (let graine = 1; graine <= 600; graine++)
      for (const x of tirerQuestions(creerRng(graine), tous, [], QUIZ.questions, groupes)) compte[ORDRE_COLLECTIONS.find((c) => COLLECTIONS[c].ids.includes(decomposer(x).personnaliteId))!]++;
    const total = 600 * QUIZ.questions;
    for (const c of ORDRE_COLLECTIONS) expect(compte[c] / total, c).toBeGreaterThan(0.26);
  });

  it("le quiz du jeu propose des questions des autres collections, et reprend le quiz en cours", () => {
    magasin.getState().activerDemo(true);
    const vues = new Set<string>();
    for (let n = 0; n < 40; n++) {
      magasin.setState({ quizEnCours: null });
      for (const x of commencerQuiz()) vues.add(ORDRE_COLLECTIONS.find((c) => COLLECTIONS[c].ids.includes(decomposer(x).personnaliteId))!);
    }
    expect([...vues].sort()).toEqual([...ORDRE_COLLECTIONS].sort());
    const en = commencerQuiz();
    expect(commencerQuiz()).toEqual(en);
  });
});
