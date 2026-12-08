import { describe, expect, it } from "vitest";
import { COLLECTIONS, collectionActive, ORDRE_COLLECTIONS, type CollectionId } from "../collections/registre";
import { changerCollection, etatCollection, magasin, ouvrirBooster } from "./jeu";

const collectionDe = (id: string) => ORDRE_COLLECTIONS.find((c) => COLLECTIONS[c].ids.includes(id))!;

describe("booster France TCG", () => {
  it.each(ORDRE_COLLECTIONS)("depuis la collection %s, au moins une carte vient d'une autre collection, et chaque autre collection peut sortir", (id: CollectionId) => {
    changerCollection(id);
    expect(collectionActive().id).toBe(id);
    magasin.getState().activerDemo(true);
    const vues = new Set<CollectionId>();
    for (let n = 0; n < 60; n++) {
      magasin.setState({ plisDisponibles: 1 });
      const r = ouvrirBooster();
      expect(r.badges).toHaveLength(r.titres.length);
      const collections = r.titres.map((t) => collectionDe(t.personnaliteId));
      expect(collections.some((c) => c !== id)).toBe(true);
      collections.forEach((c) => vues.add(c));
    }
    for (const c of ORDRE_COLLECTIONS) expect(vues.has(c), `${c} depuis ${id}`).toBe(true);
  });

  it("range chaque carte dans l'album de sa collection", () => {
    changerCollection("pantheon");
    magasin.getState().activerDemo(true);
    const avant = ORDRE_COLLECTIONS.map((c) => Object.keys(etatCollection(c).collection).length);
    for (let n = 0; n < 20; n++) {
      magasin.setState({ plisDisponibles: 1 });
      ouvrirBooster();
    }
    for (const [i, c] of ORDRE_COLLECTIONS.entries()) {
      const ids = Object.keys(etatCollection(c).collection);
      expect(ids.length).toBeGreaterThanOrEqual(avant[i]!);
      for (const id of ids) expect(COLLECTIONS[c].ids).toContain(id);
    }
    expect(Object.keys(etatCollection("france98").collection).length).toBeGreaterThan(0);
  });
});
