import { describe, expect, it } from "vitest";
import { avecDelta } from "../game/collection";
import { construireAlbum, meilleureVersionPossedee, versionsPossedees } from "./album";

let collection = avecDelta({}, "victor-hugo", "commune", 2);
collection = avecDelta(collection, "victor-hugo", "holo", 1);
collection = avecDelta(collection, "voltaire", "illustree", 1);

describe("album", () => {
  it("range les 27 personnalités dans leurs 5 familles, les manquantes en silhouette", () => {
    const sections = construireAlbum(collection, { famille: "toutes", version: "toutes" });
    expect(sections.map((s) => s.libelle)).toEqual(["Lumières", "Lettres", "Sciences et savoirs", "République et droits", "Résistance"]);
    expect(sections.reduce((n, s) => n + s.entrees.length, 0)).toBe(27);
    const silhouettes = sections.flatMap((s) => s.entrees).filter((e) => e.version === null);
    expect(silhouettes).toHaveLength(25);
  });

  it("affiche la meilleure version possédée", () => {
    expect(meilleureVersionPossedee(collection, "victor-hugo")).toBe("holo");
    expect(meilleureVersionPossedee(collection, "jean-zay")).toBeNull();
    expect(versionsPossedees(collection, "victor-hugo")).toEqual(["commune", "holo"]);
  });

  it("compte les personnalités possédées par famille", () => {
    const lettres = construireAlbum(collection, { famille: "lettres", version: "toutes" });
    expect(lettres).toHaveLength(1);
    expect(lettres[0]).toMatchObject({ possedees: 1, total: 5 });
  });

  it("filtre par version : silhouette si la version n'est pas possédée", () => {
    const [lettres] = construireAlbum(collection, { famille: "lettres", version: "commune" });
    expect(lettres!.entrees.find((e) => e.p.id === "victor-hugo")!.version).toBe("commune");
    const [lumieres] = construireAlbum(collection, { famille: "lumieres", version: "commune" });
    expect(lumieres!.entrees.find((e) => e.p.id === "voltaire")!.version).toBeNull();
  });
});
