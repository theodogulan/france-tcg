import { describe, expect, it } from "vitest";
import { creerMagasin } from "../game/store";
import { HEROS, questionsHeros } from "./bd/heros";
import { COLLECTIONS } from "./registre";

describe("collections", () => {
  it.each(Object.values(COLLECTIONS))("$nom : chaque identifiant a un élément, une famille connue et deux questions", (def) => {
    expect(def.elements.map((e) => e.id)).toEqual([...def.ids]);
    const familles = new Set(def.familles.map((f) => f.id));
    for (const id of def.ids) {
      const e = def.element(id)!;
      expect(familles.has(e.famille)).toBe(true);
      for (const i of [0, 1]) {
        const q = def.question(id, i)!;
        expect(q.choix).toHaveLength(4);
        expect(new Set(q.choix).size).toBe(4);
        expect(q.reponse).toBeGreaterThanOrEqual(0);
        expect(q.reponse).toBeLessThan(4);
        expect(q.aRelire).toBe(true);
      }
      expect(def.sousTitre(id)).not.toBe("");
    }
  });

  it("BD : 9 pionniers et 6 héros inventés dans l'album", () => {
    const bd = COLLECTIONS.bd;
    expect(bd.elements.filter((e) => e.famille === "pionniers")).toHaveLength(9);
    expect(bd.elements.filter((e) => e.famille === "inventes")).toHaveLength(6);
  });

  it("BD : la bonne réponse des pionniers vient de la carte (créateur, année)", () => {
    for (const h of HEROS.filter((x) => x.statut === "domaine-public")) {
      const [createur, annee] = questionsHeros(h);
      expect(createur!.choix[createur!.reponse]).toBe(h.createur);
      expect(annee!.choix[annee!.reponse]).toBe(String(h.premiereApparition));
    }
  });

  it("BD : les questions sur les héros inventés ne portent que sur leur carte", () => {
    for (const h of HEROS.filter((x) => x.statut === "invente")) {
      const [signe, atout] = questionsHeros(h);
      expect(signe!.choix[signe!.reponse]).toBe(h.signeDistinctif);
      expect(atout!.choix[atout!.reponse]).toBe(h.atout);
    }
  });

  it("BD : aucun tiret long dans les textes générés", () => {
    for (const h of HEROS) {
      const textes = [COLLECTIONS.bd.sousTitre(h.id), COLLECTIONS.bd.apresQuestion(h.id), ...questionsHeros(h).flatMap((q) => [q.question, ...q.choix])];
      for (const t of textes) expect(t).not.toMatch(/[—–]/);
    }
  });

  it("un magasin BD ne tire que des héros, sur sa propre sauvegarde", () => {
    const stockage = new Map<string, string>();
    const options = {
      graine: 7,
      stockage: { getItem: (k: string) => stockage.get(k) ?? null, setItem: (k: string, v: string) => void stockage.set(k, v), removeItem: (k: string) => void stockage.delete(k) },
    };
    const bd = creerMagasin({ ...options, ids: COLLECTIONS.bd.ids, nom: "pantheon-jeu-bd" });
    const pantheon = creerMagasin({ ...options, nom: "pantheon-jeu" });
    const pli = bd.getState().ouvrirPli();
    for (const t of pli.titres) expect(COLLECTIONS.bd.ids).toContain(t.personnaliteId);
    expect(Object.keys(pantheon.getState().collection)).toHaveLength(0);
    expect([...stockage.keys()]).toContain("pantheon-jeu-bd");
  });
});
