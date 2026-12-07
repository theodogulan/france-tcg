import { describe, expect, it } from "vitest";
import donnees from "./heros.json";
import { bandeHumoristique, LONGUEUR_LIGNE } from "./mrz";

describe("bande humoristique façon MRZ", () => {
  for (const h of donnees.heros) {
    it(`${h.id} : ne suit aucun format officiel`, () => {
      const lignes = bandeHumoristique(h);
      for (const l of lignes) {
        expect(l).toHaveLength(LONGUEUR_LIGNE);
        expect([30, 36, 44]).not.toContain(l.length);
        expect(l).toMatch(/^[A-Z0-9<]+$/);
      }
      // Pas de type de document ni de code pays en tête (ID, P<, IDFRA…).
      expect(lignes[0]).not.toMatch(/^(I|P|A|C|V)[A-Z<]FRA/);
      expect(lignes[0].startsWith("HEROS<BD<")).toBe(true);
    });
  }
});
