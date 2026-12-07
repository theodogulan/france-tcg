import { describe, expect, it } from "vitest";
import { ENCHERES, GRAINE_DEMO } from "./config";
import { avecDelta, nombre } from "./collection";
import { offreMinimale } from "./encheres";
import { ErreurJeu } from "./erreurs";
import { creerMagasin, stockageMemoire } from "./store";

function magasin(graine = GRAINE_DEMO) {
  let maintenant = new Date(2026, 11, 7, 10, 0).getTime();
  const stockage = stockageMemoire();
  const horloge = () => maintenant;
  return {
    stockage,
    horloge,
    avancer: (ms: number) => void (maintenant += ms),
    m: creerMagasin({ stockage, horloge, graine }),
    recharger: () => creerMagasin({ stockage, horloge, graine: 999 }),
  };
}

describe("magasin du jeu", () => {
  it("ouvre le pli gratuit, range les titres et persiste la progression au rechargement", () => {
    const { m, recharger } = magasin();
    const pli = m.getState().ouvrirPli();
    expect(pli.titres).toHaveLength(3);
    expect(pli.badges[0]).toBe("nouveau");
    expect(() => m.getState().ouvrirPli()).toThrow(ErreurJeu);

    const recharge = recharger().getState();
    expect(recharge.collection).toEqual(m.getState().collection);
    expect(recharge.rngEtat).toBe(m.getState().rngEtat);
    expect(recharge.ouvertures).toBe(1);
  });

  it("reprend la suite des tirages après un rechargement", () => {
    const a = magasin();
    a.m.getState().ouvrirPli();
    a.avancer(25 * 3_600_000);
    const suiteSansRechargement = a.m.getState().ouvrirPli();

    const b = magasin();
    b.m.getState().ouvrirPli();
    b.avancer(25 * 3_600_000);
    expect(b.recharger().getState().ouvrirPli()).toEqual(suiteSansRechargement);
  });

  it("donne les mêmes plis avec la graine de démo", () => {
    expect(magasin().m.getState().ouvrirPli()).toEqual(magasin().m.getState().ouvrirPli());
  });

  it("gagne un pli et des tampons au quiz, puis ouvre ce pli", () => {
    const { m } = magasin();
    m.getState().ouvrirPli();
    expect(m.getState().enregistrerQuiz(4)).toEqual({ tampons: 40, pli: true });
    expect(m.getState().tampons).toBe(40);
    m.getState().ouvrirPli();
    expect(m.getState().plisDisponibles).toBe(0);
  });

  it("garde les mêmes questions de quiz jusqu'à la fin, même après rechargement", () => {
    const { m, recharger } = magasin();
    const questions = m.getState().commencerQuiz();
    expect(questions).toHaveLength(4);
    expect(m.getState().commencerQuiz()).toEqual(questions);
    expect(recharger().getState().commencerQuiz()).toEqual(questions);
  });

  it("crédite le quiz terminé, décompte le quota et refuse un 4e quiz le même jour", () => {
    const { m } = magasin();
    m.getState().commencerQuiz();
    expect(m.getState().terminerQuiz(3)).toEqual({ tampons: 20, pli: true });
    expect(m.getState().quizEnCours).toBeNull();
    expect(m.getState().plisDisponibles).toBe(1);
    for (let i = 0; i < 2; i++) {
      m.getState().commencerQuiz();
      m.getState().terminerQuiz(1);
    }
    expect(m.getState().tampons).toBe(20);
    expect(() => m.getState().commencerQuiz()).toThrow(ErreurJeu);
    expect(() => m.getState().terminerQuiz(4)).toThrow(ErreurJeu);
  });

  it("ne repose pas les questions des derniers quiz", () => {
    const { m } = magasin();
    m.getState().reglerDemo({ actif: true });
    const premier = m.getState().commencerQuiz();
    m.getState().terminerQuiz(0);
    const second = m.getState().commencerQuiz();
    expect(second.filter((q) => premier.includes(q))).toEqual([]);
  });

  it("force une Légendaire une seule fois en mode démo", () => {
    const { m, avancer } = magasin();
    m.getState().reglerDemo({ actif: true, forcerLegendaire: true });
    expect(m.getState().ouvrirPli().meilleure).toBe("legendaire");
    expect(m.getState().demo.forcerLegendaire).toBe(false);
    avancer(2 * 60_000);
    expect(() => m.getState().ouvrirPli()).not.toThrow();
  });

  it("fusionne et fond en créditant les tampons", () => {
    const { m } = magasin();
    m.setState({ collection: avecDelta({}, "jean-zay", "commune", 5) });
    expect(m.getState().fusionner("jean-zay", "commune")).toBe("illustree");
    expect(m.getState().fondre("jean-zay", "commune")).toBe(5);
    expect(m.getState().tampons).toBe(5);
    expect(nombre(m.getState().collection, "jean-zay", "commune")).toBe(1);
  });

  it("anime l'hôtel des ventes : 3 lots, adjudication, remise en vente, rejouable avec la graine", () => {
    const jouer = () => {
      const { m, avancer } = magasin();
      m.getState().actualiserVentes();
      const initiaux = m.getState().ventes.map((l) => l.id);
      expect(initiaux).toHaveLength(3);
      for (let i = 0; i < 200; i++) {
        avancer(1000);
        m.getState().actualiserVentes();
      }
      const s = m.getState();
      expect(s.ventes).toHaveLength(3);
      expect(s.adjudications.length).toBeGreaterThan(0);
      expect(s.ventes.map((l) => l.titre.version).sort()).toEqual(["holo", "holo", "legendaire"]);
      return { ventes: s.ventes, adjudications: s.adjudications };
    };
    expect(jouer()).toEqual(jouer());
  });

  it("refuse une offre au-delà du solde, en tenant compte des tampons déjà engagés", () => {
    const { m } = magasin();
    m.getState().actualiserVentes();
    const [a, b] = m.getState().ventes.filter((l) => l.titre.version === "holo");
    const minA = offreMinimale(a!);
    const minB = offreMinimale(b!);
    m.setState({ tampons: minA + minB - 1 });
    m.getState().encherir(a!.id, minA);
    expect(() => m.getState().encherir(b!.id, minB)).toThrow(/Solde insuffisant/);
    m.setState({ tampons: minA + minB });
    expect(() => m.getState().encherir(b!.id, minB)).not.toThrow();
  });

  it("met en vente un doublon Holographique et le rend s'il ne trouve pas preneur", () => {
    const { m, avancer } = magasin();
    m.getState().actualiserVentes();
    m.setState({ collection: avecDelta({}, "jean-moulin", "holo", 2) });
    const id = m.getState().mettreEnVente("jean-moulin", "holo");
    expect(nombre(m.getState().collection, "jean-moulin", "holo")).toBe(1);
    expect(m.getState().ventes).toHaveLength(4);
    // Plus aucun enchérisseur ne peut suivre : on simule un lot sans offre.
    m.setState({
      ventes: m.getState().ventes.map((l) =>
        l.id === id ? { ...l, encherisseurs: l.encherisseurs.map((e) => ({ ...e, prochaineOffreA: null })) } : l,
      ),
    });
    avancer(ENCHERES.dureeMs + 1000);
    m.getState().actualiserVentes();
    expect(m.getState().ventes.find((l) => l.id === id)).toBeUndefined();
    expect(m.getState().adjudications.find((l) => l.id === id)?.statut).toBe("invendu");
    expect(nombre(m.getState().collection, "jean-moulin", "holo")).toBe(2);
  });

  it("refuse de vendre un exemplaire unique ou une version non vendable", () => {
    const { m } = magasin();
    m.setState({ collection: avecDelta({}, "jean-moulin", "holo", 1) });
    expect(() => m.getState().mettreEnVente("jean-moulin", "holo")).toThrow(ErreurJeu);
    expect(() => m.getState().mettreEnVente("jean-moulin", "commune" as "holo")).toThrow(ErreurJeu);
  });

  it("en démo illimitée, ouvre des plis sans en consommer et enchérit sans solde", () => {
    const { m } = magasin();
    m.getState().activerDemo(true);
    m.getState().reglerDemo({ illimite: true });
    for (let i = 0; i < 5; i++) m.getState().ouvrirPli();
    expect(m.getState().ouvertures).toBe(5);
    m.getState().actualiserVentes();
    const lot = m.getState().ventes[0]!;
    expect(() => m.getState().encherir(lot.id, offreMinimale(lot))).not.toThrow();
  });

  it("repart de la graine fixe à l'activation du mode démo et rejoue la même salle", () => {
    const { m, avancer } = magasin(42);
    m.getState().activerDemo(true);
    expect(m.getState().rngEtat).toBe(GRAINE_DEMO);
    m.getState().relancerSalle();
    const premiere = m.getState().ventes;
    avancer(5000);
    m.getState().relancerSalle();
    const seconde = m.getState().ventes;
    const relatif = (lots: typeof premiere) => lots.map((l) => ({ ...l, debut: 0, fin: l.fin - l.debut, encherisseurs: l.encherisseurs.map((e) => ({ ...e, prochaineOffreA: e.prochaineOffreA! - l.debut })), offres: l.offres.map((o) => ({ ...o, a: o.a - l.debut })) }));
    expect(relatif(seconde)).toEqual(relatif(premiere));
  });

  it("remet tout à zéro, avec la graine fixe en mode démo", () => {
    const { m } = magasin(42);
    m.getState().reglerDemo({ actif: true });
    m.getState().ouvrirPli();
    m.getState().reinitialiser();
    const s = m.getState();
    expect(s.collection).toEqual({});
    expect(s.ouvertures).toBe(0);
    expect(s.rngEtat).toBe(GRAINE_DEMO);
    expect(s.demo.actif).toBe(true);
  });

  it("démo : un rechargement remet un booster à ouvrir, hors démo non", () => {
    const { m, recharger } = magasin();
    m.getState().activerDemo(true);
    m.getState().ouvrirPli();
    expect(recharger().getState().plisDisponibles).toBeGreaterThanOrEqual(1);
    m.getState().activerDemo(false);
    m.setState({ plisDisponibles: 0 });
    expect(recharger().getState().plisDisponibles).toBe(0);
  });

  it("booster mêlé : au moins une carte de l'autre collection, rangée dans sa partie, mêmes versions", () => {
    const { m } = magasin();
    const autre = magasin();
    const idsAutre = ["x1", "x2", "x3"];
    m.getState().activerDemo(true);
    for (let n = 0; n < 20; n++) {
      m.setState({ plisDisponibles: 1 });
      const r = m.getState().ouvrirPli({ ids: idsAutre, recevoir: (t) => autre.m.getState().recevoirTitres(t) });
      expect(r.titres.some((t) => idsAutre.includes(t.personnaliteId))).toBe(true);
      expect(r.badges).toHaveLength(3);
      expect(r.titres).toHaveLength(3);
    }
    const chez = (c: Record<string, unknown>) => Object.keys(c).filter((k) => idsAutre.includes(k)).length;
    expect(chez(autre.m.getState().collection)).toBeGreaterThan(0);
    expect(chez(m.getState().collection)).toBe(0);
  });
});
