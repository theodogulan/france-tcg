import { describe, expect, it } from "vitest";
import { creerRng, deriverGraine } from "./rng";

describe("générateur à graine", () => {
  it("donne la même suite pour la même graine", () => {
    const a = creerRng(1885);
    const b = creerRng(1885);
    const suiteA = Array.from({ length: 50 }, () => a.suivant());
    const suiteB = Array.from({ length: 50 }, () => b.suivant());
    expect(suiteA).toEqual(suiteB);
  });

  it("donne des suites différentes pour des graines différentes", () => {
    expect(creerRng(1).suivant()).not.toEqual(creerRng(2).suivant());
  });

  it("reprend exactement la suite à partir de son état sauvegardé", () => {
    const rng = creerRng(42);
    for (let i = 0; i < 10; i++) rng.suivant();
    const reprise = creerRng(rng.etat);
    expect(reprise.suivant()).toEqual(rng.suivant());
  });

  it("reste dans [0, 1) et répartit les entiers uniformément", () => {
    const rng = creerRng(7);
    const compte = new Array(10).fill(0);
    for (let i = 0; i < 100_000; i++) {
      const x = rng.suivant();
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
      compte[Math.floor(x * 10)]++;
    }
    for (const c of compte) expect(Math.abs(c - 10_000)).toBeLessThan(500);
  });

  it("dérive des graines distinctes", () => {
    const rng = creerRng(3);
    expect(deriverGraine(rng)).not.toEqual(deriverGraine(rng));
  });
});
