import { describe, expect, it } from "vitest";
import { PLI_GARANTIE_LEGENDAIRE, RANG, VERSIONS, type Version } from "./config";
import { IDS_PERSONNALITES } from "./corpus";
import { creerRng, type Rng } from "./rng";
import { chancesAffichees, probabilitesAPartirDe, tirerPli, type ResultatPli } from "./tirage";

const ids = IDS_PERSONNALITES;

function simuler(graine: number, plis: number): ResultatPli[] {
  const rng = creerRng(graine);
  const resultats: ResultatPli[] = [];
  let compteur = 0;
  for (let i = 0; i < plis; i++) {
    const r = tirerPli(rng, ids, compteur);
    compteur = r.plisDepuisLegendaire;
    resultats.push(r);
  }
  return resultats;
}

function taux(titres: { version: Version }[]): Record<Version, number> {
  const t = { commune: 0, illustree: 0, holo: 0, legendaire: 0 };
  for (const x of titres) t[x.version]++;
  for (const v of VERSIONS) t[v] = (t[v] / titres.length) * 100;
  return t;
}

/** Générateur truqué qui renvoie toujours 0 : la version la plus commune à chaque tirage. */
const rngMalchanceux: Rng = { suivant: () => 0, entier: () => 0, entre: (min) => min, etat: 0 };

describe("simulation de 1 000 plis (graine de démo)", () => {
  const plis = simuler(1885, 1000);
  const titres = plis.flatMap((p) => p.titres);

  it("tombe à 70 / 22 / 7 / 1 % à 2 points près sur les emplacements 1 et 2", () => {
    const libres = titres.filter((t) => t.emplacement <= 2);
    expect(libres).toHaveLength(2000);
    const t = taux(libres);
    console.info("Emplacements 1 et 2 :", Object.entries(t).map(([v, p]) => `${v} ${p.toFixed(2)} %`).join(", "));
    expect(Math.abs(t.commune - 70)).toBeLessThanOrEqual(2);
    expect(Math.abs(t.illustree - 22)).toBeLessThanOrEqual(2);
    expect(Math.abs(t.holo - 7)).toBeLessThanOrEqual(2);
    expect(Math.abs(t.legendaire - 1)).toBeLessThanOrEqual(2);
  });

  it("respecte la garantie : le 3e titre de chaque pli est au moins Illustré", () => {
    for (const pli of plis) {
      const troisieme = pli.titres.find((t) => t.emplacement === 3)!;
      expect(RANG[troisieme.version]).toBeGreaterThanOrEqual(RANG.illustree);
    }
  });

  it("respecte la garantie : jamais plus de 40 plis sans Légendaire", () => {
    let sansLegendaire = 0;
    for (const pli of plis) {
      sansLegendaire = pli.titres.some((t) => t.version === "legendaire") ? 0 : sansLegendaire + 1;
      expect(sansLegendaire).toBeLessThan(PLI_GARANTIE_LEGENDAIRE);
    }
  });

  it("révèle le titre le plus rare en dernier", () => {
    for (const pli of plis) {
      const rangs = pli.titres.map((t) => RANG[t.version]);
      expect(rangs).toEqual([...rangs].sort((a, b) => a - b));
    }
  });

  it("tire les personnalités uniformément (rareté sur la version, jamais sur la personne)", () => {
    const compte = new Map<string, number>();
    for (const t of titres) compte.set(t.personnaliteId, (compte.get(t.personnaliteId) ?? 0) + 1);
    expect(compte.size).toBe(27);
    const attendu = titres.length / 27;
    // Khi-deux à 26 degrés de liberté : 54 correspond à un seuil d'environ 0,1 %.
    const khi2 = [...compte.values()].reduce((s, c) => s + (c - attendu) ** 2 / attendu, 0);
    expect(khi2).toBeLessThan(54);
  });
});

describe("garanties sur 20 graines de 1 000 plis", () => {
  it("tient les taux et les deux garanties quelle que soit la graine", () => {
    for (let graine = 1; graine <= 20; graine++) {
      const plis = simuler(graine, 1000);
      let sans = 0;
      for (const pli of plis) {
        expect(RANG[pli.titres.find((t) => t.emplacement === 3)!.version]).toBeGreaterThanOrEqual(1);
        sans = pli.titres.some((t) => t.version === "legendaire") ? 0 : sans + 1;
        expect(sans).toBeLessThan(PLI_GARANTIE_LEGENDAIRE);
      }
      const t = taux(plis.flatMap((p) => p.titres).filter((x) => x.emplacement <= 2));
      // Écart type de la Commune sur 2 000 titres : environ 1 point. 4 points couvrent toutes les graines.
      expect(Math.abs(t.commune - 70)).toBeLessThan(4);
    }
  });
});

describe("garantie des 40 plis avec un générateur malchanceux", () => {
  it("force une Légendaire exactement au 40e pli, puis repart de zéro", () => {
    let compteur = 0;
    for (let n = 1; n <= 80; n++) {
      const r = tirerPli(rngMalchanceux, ids, compteur);
      const aUneLegendaire = r.titres.some((t) => t.version === "legendaire");
      expect(aUneLegendaire).toBe(n % 40 === 0);
      expect(r.garantieDeclenchee).toBe(n % 40 === 0);
      compteur = r.plisDepuisLegendaire;
    }
  });

  it("sans garantie, le malchanceux obtient 2 Communes et 1 Illustrée", () => {
    const r = tirerPli(rngMalchanceux, ids, 0);
    expect(r.titres.map((t) => t.version)).toEqual(["commune", "commune", "illustree"]);
  });
});

describe("mode démo", () => {
  it("force une Légendaire au prochain pli", () => {
    const r = tirerPli(rngMalchanceux, ids, 0, { forcerLegendaire: true });
    expect(r.titres.at(-1)?.version).toBe("legendaire");
    expect(r.legendaireForcee).toBe(true);
    expect(r.plisDepuisLegendaire).toBe(0);
  });
});

describe("chances affichées", () => {
  it("renormalise le 3e emplacement sur Illustrée, Holographique, Légendaire", () => {
    const p = probabilitesAPartirDe("illustree");
    expect(p.commune).toBe(0);
    expect(p.illustree).toBeCloseTo(22 / 30);
    expect(p.holo).toBeCloseTo(7 / 30);
    expect(p.legendaire).toBeCloseTo(1 / 30);
  });

  it("annonce environ 5,3 % de plis avec au moins une Légendaire", () => {
    expect(chancesAffichees().auMoinsUnParPli.legendaire).toBeCloseTo(1 - 0.99 * 0.99 * (29 / 30), 6);
  });
});
