import { describe, expect, it } from "vitest";
import { ENCHERES } from "./config";
import { avecDelta, nombre } from "./collection";
import { IDS_PERSONNALITES } from "./corpus";
import {
  JOUEUR,
  avancer,
  creerLot,
  creerSalle,
  encherirJoueur,
  meilleureOffre,
  offreMinimale,
  reglerLot,
  tamponsEngages,
  type Lot,
} from "./encheres";
import { ErreurJeu } from "./erreurs";
import { creerRng } from "./rng";

const T0 = 1_000_000;
const lotHolo = (graine = 1885, vendeur: Lot["vendeur"] = "maison") =>
  creerLot({
    id: "lot-1",
    titre: { personnaliteId: "marie-curie", version: "holo" },
    vendeur,
    debut: T0,
    graine,
    dureeMs: ENCHERES.dureeMs,
  });

/** Avance seconde par seconde jusqu'à la fin, comme le ferait l'interface. */
function jusquAuBout(lot: Lot): Lot {
  let l = lot;
  for (let t = l.debut; l.statut === "en_cours"; t += 1000) l = avancer(l, t);
  return l;
}

describe("vente simulée", () => {
  it("fixe les plafonds entre 0,8 et 1,6 fois la mise à prix", () => {
    for (let graine = 1; graine <= 50; graine++) {
      for (const e of lotHolo(graine).encherisseurs) {
        expect(e.plafond).toBeGreaterThanOrEqual(80);
        expect(e.plafond).toBeLessThanOrEqual(160);
      }
    }
  });

  it("se joue de bout en bout : offres croissantes d'au moins 10 %, plafonds respectés, adjudication", () => {
    for (let graine = 1; graine <= 50; graine++) {
      const lot = jusquAuBout(lotHolo(graine));
      expect(["adjuge", "invendu"]).toContain(lot.statut);
      expect(lot.statut === "adjuge").toBe(lot.offres.length > 0);
      lot.offres.forEach((o, i) => {
        const e = lot.encherisseurs.find((x) => x.id === o.auteur)!;
        expect(o.montant).toBeLessThanOrEqual(e.plafond);
        if (i === 0) expect(o.montant).toBeGreaterThanOrEqual(lot.miseAPrix);
        else expect(o.montant * 10).toBeGreaterThanOrEqual(lot.offres[i - 1]!.montant * 11);
        if (i > 0) expect(o.auteur).not.toBe(lot.offres[i - 1]!.auteur);
        expect(o.a).toBeLessThan(lot.fin);
      });
    }
  });

  it("espace les tentatives de chaque enchérisseur de 3 à 12 secondes", () => {
    const lot = jusquAuBout(lotHolo());
    const parAuteur = new Map<string, number[]>();
    for (const o of lot.offres) parAuteur.set(o.auteur, [...(parAuteur.get(o.auteur) ?? []), o.a]);
    for (const instants of parAuteur.values()) {
      for (let i = 1; i < instants.length; i++) expect(instants[i]! - instants[i - 1]!).toBeGreaterThanOrEqual(3000);
    }
    for (const instant of [...parAuteur.values()].map((x) => x[0]!)) {
      expect(instant - lot.debut).toBeGreaterThanOrEqual(3000);
    }
  });

  it("fait ouvrir la vente par un seul enchérisseur, les autres n'entrant en jeu qu'à la fin", () => {
    for (let graine = 1; graine <= 100; graine++) {
      const lot = lotHolo(graine);
      const precoces = lot.encherisseurs.filter((e) => e.prochaineOffreA! < lot.fin - ENCHERES.reveilMs);
      expect(precoces).toHaveLength(1);
      const fini = jusquAuBout(lot);
      const auteursPrecoces = new Set(fini.offres.filter((o) => o.a < lot.debut + ENCHERES.dureeMs - ENCHERES.reveilMs).map((o) => o.auteur));
      expect(auteursPrecoces.size).toBeLessThanOrEqual(1);
    }
  });

  it("anime la fin de vente : la plupart des ventes connaissent une offre fictive dans les 10 dernières secondes", () => {
    let tendues = 0;
    let adjugees = 0;
    for (let graine = 1; graine <= 300; graine++) {
      const fini = jusquAuBout(lotHolo(graine));
      if (fini.statut !== "adjuge") continue;
      adjugees++;
      if (fini.offres.some((o) => o.a >= fini.debut + ENCHERES.dureeMs - 10_000)) tendues++;
    }
    console.info(`Ventes avec une offre fictive dans les 10 dernières secondes : ${tendues}/${adjugees}`);
    expect(tendues / adjugees).toBeGreaterThan(0.8);
  });

  it("donne le même déroulé, à la milliseconde, en avançant d'un coup ou seconde par seconde", () => {
    const dUnCoup = avancer(lotHolo(), T0 + 10 * 60_000);
    expect(dUnCoup).toEqual(jusquAuBout(lotHolo()));
  });
});

describe("graine fixe", () => {
  it("rejoue la même vente à l'identique, offres du joueur comprises", () => {
    const jouer = () => {
      let l = avancer(lotHolo(1885), T0 + 20_000);
      l = encherirJoueur(l, offreMinimale(l), T0 + 20_000);
      l = avancer(l, T0 + 60_000);
      if (l.statut === "en_cours" && meilleureOffre(l)?.auteur !== JOUEUR) l = encherirJoueur(l, offreMinimale(l), T0 + 60_000);
      return jusquAuBout(l);
    };
    const premiere = jouer();
    expect(premiere.offres.length).toBeGreaterThan(1);
    expect(jouer()).toEqual(premiere);
  });

  it("recrée la même salle à partir de la même graine", () => {
    const a = creerSalle(creerRng(1885), IDS_PERSONNALITES, T0, ENCHERES.dureeMs, 1);
    const b = creerSalle(creerRng(1885), IDS_PERSONNALITES, T0, ENCHERES.dureeMs, 1);
    expect(a).toEqual(b);
    expect(a.lots.map((l) => l.titre.version)).toEqual(["holo", "holo", "legendaire"]);
    expect(a.lots.map((l) => l.miseAPrix)).toEqual([100, 100, 400]);
    expect(new Set(a.lots.map((l) => l.fin)).size).toBe(3);
  });
});

describe("prolongation", () => {
  it("relance le compte à rebours à 10 secondes pour une offre dans les 10 dernières secondes", () => {
    let l = lotHolo();
    const t = l.fin - 4000;
    l = avancer(l, t);
    if (meilleureOffre(l)?.auteur !== JOUEUR) l = encherirJoueur(l, offreMinimale(l), t);
    expect(l.fin).toBe(t + 10_000);
  });

  it("ne prolonge pas une offre faite plus tôt", () => {
    const l = encherirJoueur(lotHolo(), 100, T0 + 1000);
    expect(l.fin).toBe(T0 + ENCHERES.dureeMs);
  });

  it("prolonge aussi quand un enchérisseur fictif répond dans les 10 dernières secondes", () => {
    let trouve = false;
    for (let graine = 1; graine <= 200 && !trouve; graine++) {
      let l = avancer(lotHolo(graine), T0 + 85_000);
      if (meilleureOffre(l)?.auteur === JOUEUR) continue;
      l = encherirJoueur(l, offreMinimale(l), T0 + 85_000);
      const fin = jusquAuBout(l);
      const reponse = fin.offres.at(-1)!;
      if (reponse.auteur !== JOUEUR) {
        trouve = true;
        expect(reponse.a).toBeGreaterThan(T0 + 85_000);
        expect(fin.fin).toBe(reponse.a + 10_000);
      }
    }
    expect(trouve).toBe(true);
  });
});

describe("offres du joueur", () => {
  it("exige au moins la mise à prix, puis 10 % de plus que l'offre précédente", () => {
    const l = lotHolo();
    expect(() => encherirJoueur(l, 99, T0)).toThrow(ErreurJeu);
    const apres = encherirJoueur(l, 100, T0);
    expect(offreMinimale(apres)).toBe(110);
  });

  it("refuse d'enchérir sur son propre lot, sur une vente terminée ou contre soi-même", () => {
    expect(() => encherirJoueur(lotHolo(1, "joueur"), 100, T0)).toThrow(ErreurJeu);
    expect(() => encherirJoueur(lotHolo(), 100, T0 + 10 * 60_000)).toThrow(ErreurJeu);
    const l = encherirJoueur(lotHolo(), 100, T0);
    expect(() => encherirJoueur(l, 200, T0)).toThrow(ErreurJeu);
  });

  it("compte les tampons engagés sur les ventes où le joueur est en tête", () => {
    const l = encherirJoueur(lotHolo(), 120, T0);
    expect(tamponsEngages([l])).toBe(120);
    expect(tamponsEngages([l], l.id)).toBe(0);
  });
});

describe("règlement", () => {
  const etat = { collection: avecDelta({}, "marie-curie", "holo", 1), tampons: 500 };
  const termine = (lot: Lot, offres: Lot["offres"]): Lot => ({
    ...lot,
    offres,
    statut: offres.length ? "adjuge" : "invendu",
  });

  it("le joueur gagne un lot de la maison : titre ajouté, tampons débités", () => {
    const r = reglerLot(etat, termine(lotHolo(), [{ auteur: JOUEUR, montant: 150, a: T0 }]));
    expect(r.tampons).toBe(350);
    expect(nombre(r.collection, "marie-curie", "holo")).toBe(2);
  });

  it("un enchérisseur fictif gagne un lot de la maison : rien ne change pour le joueur", () => {
    expect(reglerLot(etat, termine(lotHolo(), [{ auteur: "notaire", montant: 150, a: T0 }]))).toEqual(etat);
  });

  it("le lot du joueur est adjugé : il reçoit les tampons", () => {
    const r = reglerLot(etat, termine(lotHolo(1, "joueur"), [{ auteur: "notaire", montant: 140, a: T0 }]));
    expect(r.tampons).toBe(640);
  });

  it("le lot du joueur reste invendu : le titre revient dans l'album", () => {
    const r = reglerLot(etat, termine(lotHolo(1, "joueur"), []));
    expect(nombre(r.collection, "marie-curie", "holo")).toBe(2);
    expect(r.tampons).toBe(500);
  });
});
