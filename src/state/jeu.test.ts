import { describe, expect, it } from "vitest";
import { COLLECTIONS, collectionActive } from "../collections/registre";
import { changerCollection, magasin, ouvrirBooster } from "./jeu";

describe("booster France TCG", () => {
  it.each(["pantheon", "bd"] as const)("depuis la collection %s, au moins une carte vient de l'autre collection", (id) => {
    changerCollection(id);
    expect(collectionActive().id).toBe(id);
    const autre = id === "pantheon" ? "bd" : "pantheon";
    magasin.getState().activerDemo(true);
    for (let n = 0; n < 15; n++) {
      magasin.setState({ plisDisponibles: 1 });
      const r = ouvrirBooster();
      expect(r.titres.some((t) => COLLECTIONS[autre].ids.includes(t.personnaliteId))).toBe(true);
    }
  });
});
