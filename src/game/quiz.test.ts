import { describe, expect, it } from "vitest";
import { IDS_PERSONNALITES } from "./corpus";
import { decomposer, identifiantsQuestions, tirerQuestions } from "./quiz";
import { creerRng } from "./rng";

describe("tirage des questions", () => {
  it("compte 54 questions, 2 par personnalité", () => {
    expect(identifiantsQuestions(IDS_PERSONNALITES)).toHaveLength(54);
    expect(decomposer("victor-hugo#1")).toEqual({ personnaliteId: "victor-hugo", index: 1 });
  });

  it("tire 4 questions sur 4 personnalités différentes", () => {
    for (let graine = 1; graine <= 200; graine++) {
      const q = tirerQuestions(creerRng(graine), IDS_PERSONNALITES);
      expect(q).toHaveLength(4);
      expect(new Set(q.map((x) => decomposer(x).personnaliteId)).size).toBe(4);
    }
  });

  it("est reproductible avec la même graine", () => {
    expect(tirerQuestions(creerRng(1885), IDS_PERSONNALITES)).toEqual(tirerQuestions(creerRng(1885), IDS_PERSONNALITES));
  });

  it("évite les questions vues récemment", () => {
    const vues = identifiantsQuestions(IDS_PERSONNALITES).slice(0, 40);
    for (let graine = 1; graine <= 50; graine++) {
      for (const q of tirerQuestions(creerRng(graine), IDS_PERSONNALITES, vues)) expect(vues).not.toContain(q);
    }
  });

  it("reprend toutes les questions quand il n'en reste plus assez de nouvelles", () => {
    const vues = identifiantsQuestions(IDS_PERSONNALITES).slice(0, 50);
    expect(tirerQuestions(creerRng(3), IDS_PERSONNALITES, vues)).toHaveLength(4);
  });
});
