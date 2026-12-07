import { describe, expect, it } from "vitest";
import { ajouterTitres, avecDelta, nombre, progression, type Collection } from "./collection";
import { IDS_PERSONNALITES } from "./corpus";
import { ErreurJeu } from "./erreurs";
import { doublons, fondre, fusionner, peutFondre, peutFusionner } from "./fusion";

const avec = (n: number, version: "commune" | "illustree" | "holo" | "legendaire" = "commune"): Collection =>
  avecDelta({}, "victor-hugo", version, n);

describe("doublons", () => {
  it("compte les exemplaires au-delà du premier", () => {
    expect(doublons({}, "victor-hugo", "commune")).toBe(0);
    expect(doublons(avec(1), "victor-hugo", "commune")).toBe(0);
    expect(doublons(avec(4), "victor-hugo", "commune")).toBe(3);
  });
});

describe("fusion", () => {
  it("3 doublons donnent 1 titre de la version supérieure et le premier exemplaire est conservé", () => {
    const { collection, obtenue } = fusionner(avec(4), "victor-hugo", "commune");
    expect(obtenue).toBe("illustree");
    expect(nombre(collection, "victor-hugo", "commune")).toBe(1);
    expect(nombre(collection, "victor-hugo", "illustree")).toBe(1);
  });

  it("refuse la fusion avec seulement 2 doublons", () => {
    expect(peutFusionner(avec(3), "victor-hugo", "commune")).toBe(false);
    expect(() => fusionner(avec(3), "victor-hugo", "commune")).toThrow(ErreurJeu);
  });

  it("enchaîne Illustrée vers Holographique puis Holographique vers Légendaire", () => {
    expect(fusionner(avec(4, "illustree"), "victor-hugo", "illustree").obtenue).toBe("holo");
    expect(fusionner(avec(4, "holo"), "victor-hugo", "holo").obtenue).toBe("legendaire");
  });

  it("refuse de fusionner des Légendaires", () => {
    expect(peutFusionner(avec(10, "legendaire"), "victor-hugo", "legendaire")).toBe(false);
    expect(() => fusionner(avec(10, "legendaire"), "victor-hugo", "legendaire")).toThrow(ErreurJeu);
  });
});

describe("fonte", () => {
  it.each([
    ["commune", 5],
    ["illustree", 15],
    ["holo", 50],
  ] as const)("un doublon %s rapporte %i tampons", (version, tampons) => {
    const r = fondre(avec(2, version), "victor-hugo", version);
    expect(r.tampons).toBe(tampons);
    expect(nombre(r.collection, "victor-hugo", version)).toBe(1);
  });

  it("ne fond jamais le dernier exemplaire", () => {
    expect(peutFondre(avec(1), "victor-hugo", "commune")).toBe(false);
    expect(() => fondre(avec(1), "victor-hugo", "commune")).toThrow(ErreurJeu);
  });

  it("ne fond jamais une Légendaire", () => {
    expect(peutFondre(avec(3, "legendaire"), "victor-hugo", "legendaire")).toBe(false);
    expect(() => fondre(avec(3, "legendaire"), "victor-hugo", "legendaire")).toThrow(ErreurJeu);
  });
});

describe("collection", () => {
  it("attribue les badges Nouveau et Doublon, y compris au sein d'un même pli", () => {
    const { badges } = ajouterTitres(avec(1), [
      { personnaliteId: "victor-hugo", version: "commune" },
      { personnaliteId: "voltaire", version: "commune" },
      { personnaliteId: "voltaire", version: "commune" },
      { personnaliteId: "voltaire", version: "illustree" },
    ]);
    expect(badges).toEqual(["doublon", "nouveau", "doublon", "nouveau"]);
  });

  it("refuse un nombre d'exemplaires négatif", () => {
    expect(() => avecDelta({}, "voltaire", "holo", -1)).toThrow(ErreurJeu);
  });

  it("mesure la progression sur 27 personnalités et 108 versions", () => {
    let c = avecDelta({}, "voltaire", "commune", 2);
    c = avecDelta(c, "voltaire", "holo", 1);
    c = avecDelta(c, "victor-hugo", "illustree", 1);
    expect(progression(c, IDS_PERSONNALITES)).toEqual({
      personnalites: 2,
      versions: 3,
      totalPersonnalites: 27,
      totalVersions: 108,
    });
  });
});
