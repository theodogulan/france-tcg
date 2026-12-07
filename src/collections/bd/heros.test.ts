import { describe, expect, it } from "vitest";
import donnees from "./heros.json";
import { enLigne } from "./mrz";

const heros = donnees.heros;

describe("collection Héros de BD", () => {
  it("compte 15 héros : 9 du domaine public et 6 inventés, aux numéros uniques", () => {
    expect(heros).toHaveLength(15);
    expect(heros.filter((h) => h.statut === "domaine-public")).toHaveLength(9);
    expect(heros.filter((h) => h.statut === "invente")).toHaveLength(6);
    expect(new Set(heros.map((h) => h.numero)).size).toBe(15);
  });

  it("documente pour chaque personnage du domaine public son auteur, sa publication et la raison de son statut", () => {
    for (const h of heros.filter((x) => x.statut === "domaine-public")) {
      expect(h.createur.length).toBeGreaterThan(0);
      expect(h.premierePublication).toBeTruthy();
      expect(h.domainePublic).toMatch(/mort/);
      expect(h.premiereApparition).toBeLessThan(1935);
    }
  });

  it("ne contient aucun personnage sous droits connu", () => {
    const interdits = /ast[ée]rix|ob[ée]lix|tintin|milou|spirou|fantasio|gaston|lucky luke|largo|titeuf|blueberry|corto|val[ée]rian|schtroumpf|marsupilami|iznogoud|boule et bill|blake|mortimer|achille talon|razibus/i;
    for (const h of heros) expect(JSON.stringify(h), h.id).not.toMatch(interdits);
  });

  it("garde des blagues qui tiennent sur une ligne de 28 caractères sans être coupées", () => {
    for (const h of heros) expect(enLigne(h.blagueMrz).replace(/<+$/, "").length, h.id).toBeLessThanOrEqual(28);
  });

  it("marque tous les textes à relire et n'emploie aucun tiret long", () => {
    for (const h of heros) {
      expect(h.aRelire).toBe(true);
      expect(JSON.stringify(h)).not.toMatch(/[–—]/);
    }
  });
});
